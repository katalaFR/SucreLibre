const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const app = express();
const multer = require('multer');
const path = require('path');

app.use(express.json());
app.use(cors({
    origin: 'http://localhost:8080',
    credentials: true
}));
app.use(cookieParser());

const port = 3000

const client = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'bdd_boutique_bonbon'
}

const connection = mysql.createConnection(client);

connection.connect(err => {
    if (err) {
        console.error("Erreur connexion MySQL :", err);
        return;
    }
});

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // dossier où les images seront sauvegardées
    },
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, unique + path.extname(file.originalname));
    }
});

const upload = multer({ storage });
app.use('/uploads', express.static('uploads'));

app.get('/article', (req, res) => {
    const sql = `
        SELECT 
            p.id_produit,
            p.nom AS produit,
            p.description,
            p.stock_dispo,
            p.prix_unitaire,

            pr.libelle_pays,
            pr.libelle_ville,

            GROUP_CONCAT(DISTINCT i.lien_image ORDER BY i.id_image SEPARATOR ' | ') AS images,
            GROUP_CONCAT(DISTINCT a.nom_allergene ORDER BY a.nom_allergene SEPARATOR ' | ') AS allergenes,
            GROUP_CONCAT(DISTINCT ml.libelle_livraison ORDER BY ml.libelle_livraison SEPARATOR ' | ') AS methodes_livraison,
            GROUP_CONCAT(DISTINCT c.libelle_categorie ORDER BY c.libelle_categorie SEPARATOR ' | ') AS categories,
            GROUP_CONCAT(DISTINCT r.nom_entreprise ORDER BY r.nom_entreprise SEPARATOR ' | ') AS revendeurs

        FROM produit p

        JOIN provenance pr ON p.id_provenance = pr.id_provenance

        LEFT JOIN image i ON p.id_produit = i.id_produit

        LEFT JOIN possede po ON p.id_produit = po.id_produit
        LEFT JOIN allergene a ON po.id_allergene = a.id_allergene

        LEFT JOIN livrer lv ON p.id_produit = lv.id_produit
        LEFT JOIN methode_livraison ml ON lv.id_livraison = ml.id_livraison

        LEFT JOIN categoriser ca ON p.id_produit = ca.id_produit
        LEFT JOIN categorie c ON ca.id_categorie = c.id_categorie

        LEFT JOIN vendre v ON p.id_produit = v.id_produit
        LEFT JOIN revendeur r ON v.id_compte = r.id_compte

        GROUP BY 
            p.id_produit,
            p.nom,
            p.description,
            p.stock_dispo,
            p.prix_unitaire,
            pr.libelle_pays,
            pr.libelle_ville

        ORDER BY p.id_produit
    `;

    connection.query(sql, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Erreur serveur' });
        }
        res.json(result);
    });
});

//creation compte
app.post("/create_compte_client", (req, res) => {

    const nom = req.body.nom;
    const prenom = req.body.prenom;
    const email = req.body.email;
    const adresse = req.body.adresse;
    const pays = req.body.pays;

    const crypto = require('crypto');

    function hashPassword(password) {
        return crypto
            .createHash('sha256')
            .update(password)
            .digest('hex');
    };

    const mdp = req.body.mdp;
    const hash = hashPassword(mdp);

    connection.query('SELECT COUNT(*) as nb FROM compte WHERE `email` = "' + email + '";', (err, results) => {
        console.log(results)
        if (results[0].nb == 0) {

            connection.execute('INSERT INTO `compte`(`nom`, `prenom`, `adresse`, `email`, `mdp`, `pays`, `type_compte`) VALUES (?,?,?,?,?,?,?);',
                [nom, prenom, adresse, email, hash, pays, "client"],
                function (err, results, fields) {
                    if (!err) {
                        // Récupère l'id du compte qui vient d'être cree
                        const id_nouveau_compte = results.insertId;


                        connection.execute('INSERT INTO `client`(`id_compte`) VALUES (?)',
                            [id_nouveau_compte],
                            function (err) {
                                if (err) {
                                    console.error(err);
                                    return res.sendStatus(500);
                                }

                                // Token JWT
                                const payload = { mail: email, type: "client" };
                                const secret = "météorite";
                                const token = jwt.sign(payload, secret, { expiresIn: "15m" });

                                res.cookie("token", token, {
                                    httpOnly: true,
                                    secure: false,
                                    maxAge: 900000,
                                    sameSite: 'Lax'
                                });

                                res.sendStatus(200);
                            }
                        );
                    } else {
                        res.sendStatus(404);
                    }
                }
            );
        }
        else if (results[0].nb >= 1) {
            res.sendStatus(404)
        }
    });
});

app.post("/create_compte_vendeur", (req, res) => {


    const nom = req.body.nom;
    const prenom = req.body.prenom;
    const email = req.body.email;
    const adresse = req.body.adresse;
    const pays = req.body.pays;

    const crypto = require('crypto');

    function hashPassword(password) {
        return crypto
            .createHash('sha256')
            .update(password)
            .digest('hex');
    };

    const mdp = req.body.mdp;
    const hash = hashPassword(mdp);

    const siret = req.body.siret;
    const entreprise = req.body.entreprise;

    connection.query('SELECT COUNT(*) as nb FROM compte WHERE `email` = "' + email + '";', (err, results) => {
        console.log(results)

        if (results[0].nb == 0) {
            // vérifier que l'email existe pas

            connection.execute('INSERT INTO `compte`(`nom`, `prenom`, `adresse`, `email`, `mdp`, `pays`, `type_compte`) VALUES (?,?,?,?,?,?,?);',
                [nom, prenom, adresse, email, hash, pays, "vendeur"],
                function (err, results, fields) {
                    if (!err) {
                        //récupération de l'id du compte
                        connection.execute('SELECT id_compte FROM compte WHERE email = ? AND type_compte = ?',
                            [email, "vendeur"],
                            function (err, results, fields) {
                                if (!err) {
                                    let id = results[0].id_compte;
                                    //affectation du siret/ nom entreprise au bon compte grace à l'id
                                    connection.execute('INSERT INTO `revendeur`(`id_compte`, `siret`, `nom_entreprise`, `paiement`) VALUES (?,?,?,?);',
                                        [id, siret, entreprise, "NULL"],
                                        function (err, results, fields) {
                                            if (!err) {
                                                //token JWT
                                                const payload = {
                                                    mail: email,
                                                    type: "vendeur"
                                                };

                                                const secret = "météorite";

                                                let token = jwt.sign(payload, secret, { expiresIn: "15M" });

                                                res.cookie("token", token, {
                                                    httpOnly: false,
                                                    secure: false,
                                                    maxAge: 900000, //15 min
                                                    sameSite: 'Lax'
                                                });

                                                res.sendStatus(200);
                                            }
                                            else {
                                                res.send('erreur requette')
                                            }
                                        }
                                    )
                                }
                            });
                    }
                    else {
                        res.sendStatus(404)
                    }
                }
            );
        }
        else if (results[0].nb >= 1) {
            res.sendStatus(404)
        }
    })
})

app.post("/connexion", (req, res) => {
    const crypto = require('crypto');
    const email = req.body.email;
    const mdp = crypto.createHash('sha256').update(req.body.mdp).digest('hex');

    connection.query(
        'SELECT id_compte, email, type_compte FROM compte WHERE email = ? AND mdp = ?',
        [email, mdp],
        (err, results) => {
            if (err) return res.sendStatus(500);

            if (results.length === 0) return res.sendStatus(444);

            const user = results[0];

            const payload = {
                mail: user.email,
                type: user.type_compte
            };

            const secret = "météorite";
            let token = jwt.sign(payload, secret, { expiresIn: "15m" });


            res.cookie("token", token, {
                httpOnly: false,
                secure: false,
                maxAge: 900000,
                sameSite: 'Lax'
            });

            res.json({ type: user.type_compte, email: user.email });
        }
    );
});

app.post("/refresh", (req, res) => {
    const token = req.cookies.token;
    const secret = "météorite";
    if (!token) return res.sendStatus(444);

    try {

        const decoded = jwt.verify(token, secret);

        const payload = { mail: decoded.mail, type: decoded.type };

        let newToken = jwt.sign(payload, secret, { expiresIn: "15m" });

        res.cookie("token", newToken, {
            httpOnly: false,
            secure: false,
            maxAge: 900000,
            sameSite: 'Lax'
        });

        res.sendStatus(200);
    } catch (e) {
        res.sendStatus(444);
    }
});

app.get("/refresh_Load", (req, res) => {
    const token = req.cookies.token;
    if (!token) return res.sendStatus(401);

    try {
        const decoded = jwt.verify(token, "météorite");
        res.json({ email: decoded.mail, type: decoded.type });
    } catch (e) {
        res.sendStatus(401);
    }
});


app.post("/logout", (req, res) => {
    res.clearCookie("token");
    res.sendStatus(200);
});


app.post("/commande", (req, res) => {

    // Récupération du token depuis le cookie
    const token = req.cookies.token;
    if (!token) return res.sendStatus(401);

    let emailClient;
    try {
        const decoded = jwt.verify(token, "météorite");
        emailClient = decoded.mail;
    } catch (e) {
        return res.sendStatus(444);
    }
    // On récupère l'id_compte depuis l'email
    connection.execute(
        'SELECT id_compte FROM compte WHERE email = ?',
        [emailClient],
        (err, results) => {
            if (err || results.length === 0) return res.sendStatus(500);

            const id_compte = results[0].id_compte;
            const lignes = req.body.lignes;

            if (!lignes || !lignes.length)
                return res.sendStatus(400);

            const date = new Date(Date.now()).toISOString().slice(0, 10);

            connection.execute(
                'INSERT INTO `commande`(`date_paiement`, `statut_commande`, `id_compte`) VALUES (?, ?, ?)',
                [date, "En cours", id_compte],
                (err, result) => {
                    if (err) {
                        console.error(err);
                        return res.sendStatus(500);
                    }

                    const id_commande = result.insertId;

                    const promises = lignes.map(l => {
                        const id_produit = l.id_produit;
                        const qte = l.qte;

                        return new Promise((resolve, reject) => {
                            connection.execute(
                                'INSERT INTO `ligne_commande`(`id_commande`, `id_produit`, `qte`) VALUES (?, ?, ?)',
                                [id_commande, id_produit, qte],
                                (err) => err ? reject(err) : resolve()
                            );
                        });
                    });

                    Promise.all(promises)
                        .then(() => res.json({ id_commande, statut_commande: "En cours" }))
                        .catch(err => {
                            console.error(err);
                            res.sendStatus(500);
                        });
                }
            );
        }
    );
});

const stripe = require('stripe')('sk_test_51TcLZcPGfy5UHB6tp8Y3aETgIW8hVQgz05XVPhLcy9lMHbX4MmzZpYcbE8RbaAWfjHYpvWvSvjOq7eVF7la66MHp00DfZzIu8j');

app.post("/create-payment-intent", (req, res) => {
    const montant = req.body.montant;

    stripe.paymentIntents.create({
        amount: Math.round(montant * 100), // en centimes
        currency: 'eur',
    })
        .then(paymentIntent => {
            // On renvoie uniquement le clientSecret au front
            res.json({ clientSecret: paymentIntent.client_secret });
        })
        .catch(err => {
            console.error(err);
            res.sendStatus(500);
        });
});



// Créer un produit
app.post("/produit", (req, res) => {
    const token = req.cookies.token;
    if (!token) return res.sendStatus(401);

    try {
        const decoded = jwt.verify(token, "météorite");
        if (decoded.type !== "vendeur") return res.sendStatus(403);
    } catch (e) {
        return res.sendStatus(401);
    }

    const nom = req.body.nom;
    const prix_unitaire = req.body.prix_unitaire;
    const stock_dispo = req.body.stock_dispo;
    const description = req.body.description;

    connection.execute(
        'INSERT INTO `produit`(`nom`, `prix_unitaire`, `stock_dispo`, `description`) VALUES (?,?,?,?)',
        [nom, prix_unitaire, stock_dispo, description],
        (err, result) => {
            if (err) {
                console.error(err);
                return res.sendStatus(500);
            }
            res.json({ id_produit: result.insertId });
        }
    );
});

// Modifier un produit
app.put("/produit/:id", (req, res) => {
    const token = req.cookies.token;
    if (!token) return res.sendStatus(401);

    try {
        const decoded = jwt.verify(token, "météorite");
        if (decoded.type !== "vendeur") return res.sendStatus(403);
    } catch (e) {
        return res.sendStatus(401);
    }

    const id = req.params.id;
    const nom = req.body.nom;
    const prix_unitaire = req.body.prix_unitaire;
    const stock_dispo = req.body.stock_dispo;
    const description = req.body.description;

    connection.execute(
        'UPDATE `produit` SET `nom`=?, `prix_unitaire`=?, `stock_dispo`=?, `description`=? WHERE `id_produit`=?',
        [nom, prix_unitaire, stock_dispo, description, id],
        (err) => {
            if (err) {
                console.error(err);
                return res.sendStatus(500);
            }
            res.sendStatus(200);
        }
    );
});

// Supprimer un produit
app.delete("/produit/:id", (req, res) => {
    const token = req.cookies.token;
    if (!token) return res.sendStatus(401);

    try {
        const decoded = jwt.verify(token, "météorite");
        if (decoded.type !== "vendeur") return res.sendStatus(403);
    } catch (e) {
        return res.sendStatus(401);
    }

    const id = req.params.id;
    connection.execute(
        'DELETE FROM `produit` WHERE `id_produit`=?',
        [id],
        (err) => {
            if (err) {
                console.error(err);
                return res.sendStatus(500);
            }
            res.sendStatus(200);
        }
    );
});

app.post("/produit", upload.array('images'), (req, res) => {
    // ... ton code existant ...

    const images = req.files.map(f => '/uploads/' + f.filename);

    connection.execute(
        'INSERT INTO `produit`(`nom`, `prix_unitaire`, `stock_dispo`, `description`) VALUES (?,?,?,?)',
        [nom, prix_unitaire, stock_dispo, description],
        (err, result) => {
            if (err) return res.sendStatus(500);

            const id_produit = result.insertId;

            // Insère chaque image dans la table image
            if (images.length > 0) {
                const imgPromises = images.map(lien =>
                    new Promise((resolve, reject) => {
                        connection.execute(
                            'INSERT INTO `image`(`lien_image`, `id_produit`) VALUES (?,?)',
                            [lien, id_produit],
                            (err) => err ? reject(err) : resolve()
                        );
                    })
                );
                Promise.all(imgPromises)
                    .then(() => res.json({ id_produit }))
                    .catch(() => res.sendStatus(500));
            } else {
                res.json({ id_produit });
            }
        }
    );
});

app.listen(port, () => {
    console.log('Serveur écoute sur le port ' + port)
})