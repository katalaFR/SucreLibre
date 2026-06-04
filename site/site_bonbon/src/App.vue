<template>
    <div class="app">

        <!-- ═══════════════════════════════ NAVBAR ═══════════════════════════════ -->
        <nav class="navbar">
            <div class="logo">
                <span class="logo-icon">🍬</span>
                <span>SucreLibre</span>
            </div>
            <div class="nav-links">
                <a :class="{ active: vue === 'boutique' }" @click="vue = 'boutique'">Boutique</a>
                <a :class="{ active: vue === 'compte' }" @click="vue = 'compte'">Mon compte</a>
            </div>
            <button class="cart-btn" @click="panierOuvert = !panierOuvert">
                🛒 Panier
                <span v-if="totalArticles > 0" class="cart-badge">{{ totalArticles }}</span>
            </button>
        </nav>

        <!-- ════════════════════════════ VUE BOUTIQUE ════════════════════════════ -->
        <div v-if="vue === 'boutique'">

            <!-- Hero -->
            <div class="hero">
                <p class="hero-eyebrow">100% sans sucre ajouté</p>
                <h1 class="hero-title">La douceur<br><em>sans le sucre</em></h1>
                <div class="hero-badges">
                    <span class="hbadge">Garantie sans sucre</span>
                    <span class="hbadge">Tracabilité des produis</span>
                    <span class="hbadge">Livraison rapide</span>
                </div>
            </div>

            <!-- Filtres + tri -->
            <div class="filters-bar">
                <div class="filt-group">
                </div>
                <select class="sort-select" v-model="tri">
                    <option value="">Par défaut</option>
                    <option value="prix-asc">Prix ↑</option>
                    <option value="prix-desc">Prix ↓</option>
                    <option value="nom">Nom A→Z</option>
                </select>
            </div>

            <div v-if="chargement" class="etat-message">Chargement des produits…</div>
            <div v-else-if="erreurSQL" class="etat-message erreur">{{ erreurSQL }}</div>
            <div v-else class="products-grid">
                <div v-for="p in produitsFiltres" :key="p.id_produit" class="product-card"
                    :class="{ rupture: p.stock_dispo === 0 }" @click="ouvrirDetail(p)">
                    <div class="product-img">{{ p.lien_image }}</div>
                    <div class="product-body">
                        <span class="cat-pill">{{ p.libelle_categ }}</span>
                        <p class="product-name">{{ p.nom }}</p>
                        <p class="product-origin">{{ p.libelle_ville }}, {{ p.libelle_pays }}</p>
                        <p v-if="p.allergenes" class="allergene-tag">⚠️ {{ p.allergenes.split(',')[0] }}<template
                                v-if="p.allergenes.split(',').length > 1"> +{{ p.allergenes.split(',').length - 1
                                }}</template>
                        </p>
                        <div class="product-footer">
                            <span class="product-price">{{ fmt(p.prix_unitaire) }}</span>
                            <span class="stock-info" :class="{ 'stock-zero': p.stock_dispo === 0 }">
                                {{ p.stock_dispo === 0 ? 'Rupture' : `Stock : ${p.stock_dispo}` }}
                            </span>
                        </div>
                        <button class="add-btn" :disabled="p.stock_dispo === 0" @click.stop="ajouterAuPanier(p)">{{
                            p.stock_dispo === 0 ?
                                'Indisponible' : 'Ajouter au panier' }}</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- ════════════════════════════ VUE COMPTE ═════════════════════════════ -->
        <div v-if="vue === 'compte'" class="compte-view">

            <!-- Non connecté -->
            <div v-if="!client" class="auth-card">
                <h2>{{ modeAuth === 'login' ? 'Connexion' : 'Créer un compte' }}</h2>

                <template v-if="modeAuth == 'login'">
                    <div class="form-group"><label>Email</label><input v-model="formLogin.email" type="email"
                            placeholder="votre@email.com" /></div>
                    <div class="form-group"><label>Mot de passe</label><input v-model="formLogin.mdp" type="password"
                            placeholder="••••••••" /></div>
                    <small v-if="erreurConnexion" class="error-text">{{ erreurConnexion }}</small>
                    <button class="submit-btn" v-on:click="connexion()">Se connecter</button>
                    <span class="toggle-auth" @click="modeAuth = 'register'">Pas encore de compte ? S'inscrire</span>
                </template>
                <!-- création d'un compte -->
                <template v-else>

                    <div class="form-row">
                        <div class="form-group"><label>Nom</label><input v-model="nom" placeholder="Votre nom"
                                required /></div>
                        <div class="form-group"><label>Prénom</label><input v-model="prenom" placeholder="Votre prenom"
                                required /></div>
                    </div>
                    <div class="form-group"><label>Email</label><input v-model="email" type="email"
                            placeholder="votre@email.com" required :class="{ 'input-error': emailExiste }" />
                        <small v-if="emailExiste" class="error-text">Cet email existe déjà</small>
                    </div>
                    <div class="form-group"><label>Adresse</label><input v-model="adresse"
                            placeholder="12 rue des bonbons" required /></div>
                    <div class="form-group">
                        <label>Pays</label>
                        <select v-model="pays" required>
                            <option>France</option>
                            <option>Belgique</option>
                            <option>Suisse</option>
                            <option>Canada</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Mot de passe</label>
                        <input v-model="mdp" type="password" placeholder="••••••••" required />
                    </div>
                    <div><input type="checkbox" name="vendeur" v-model="vendeur"><label>Je suis vendeur de
                            bonbon.</label></div>
                    <div v-if="vendeur">
                        <div class="form-row">
                            <div class="form-group"><label>Nom entreprise</label><input v-model="entreprise"
                                    placeholder="Nom de l'entreprise" required /></div>
                            <div class="form-group"><label>siret</label><input v-model="siret" placeholder="Votre siret"
                                    required /></div>
                        </div>
                        <button class="submit-btn"
                            v-on:click="Création_compte_vendeur(nom, prenom, email, adresse, pays, mdp, siret, entreprise)">Créer
                            mon compte</button>
                        <span class="toggle-auth" @click="modeAuth = 'login'">Déjà un compte ? Se connecter</span>
                    </div>
                    <div v-if="!vendeur">
                        <button class="submit-btn"
                            v-on:click="création_compte_client(nom, prenom, email, adresse, pays, mdp)">Créer mon
                            compte</button>
                        <span class="toggle-auth" @click="modeAuth = 'login'">Déjà un compte ? Se connecter</span>
                    </div>

                </template>
            </div>
            <!-- Connecté → espace vendeur -->
            <div v-else-if="client && client.type === 'vendeur'" class="profile-card"
                style="max-width:700px;width:100%">
                <div class="profile-avatar">{{ client.email[0].toUpperCase() }}</div>
                <p class="profile-name">{{ client.email }}</p>
                <p class="profile-type">
                    <span class="statut-badge en-cours">🏪 Vendeur</span>
                </p>

                <!-- Onglets -->
                <div
                    style="display:flex;gap:8px;margin:1.5rem 0 1rem;border-bottom:1px solid #f0ede8;padding-bottom:1rem">
                    <button class="filt-btn" :class="{ active: vueVendeur === 'mes_produits' }"
                        @click="vueVendeur = 'mes_produits'">Mes produits</button>
                    <button class="filt-btn" :class="{ active: vueVendeur === 'creer_produit' }"
                        @click="vueVendeur = 'creer_produit'; produitEnEdition = null; resetFormProduit()">+ Nouveau
                        produit</button>
                </div>

                <!-- Liste des produits -->
                <div v-if="vueVendeur === 'mes_produits'">
                    <p v-if="!resultatsSQL.length" style="font-size:13px;color:#bbb;text-align:center;padding:2rem 0">
                        Aucun
                        produit pour l'instant</p>
                    <div v-for="p in resultatsSQL" :key="p.id_produit" class="order-row"
                        style="align-items:flex-start;gap:12px">
                        <div style="font-size:32px;background:#f7f5f0;border-radius:10px;padding:8px">{{ p.lien_image }}
                        </div>
                        <div style="flex:1">
                            <p class="order-id">{{ p.nom }}</p>
                            <p class="order-date">{{ p.libelle_categ }} — {{ fmt(p.prix_unitaire) }}</p>
                            <p class="order-date">Stock : {{ p.stock_dispo }}</p>
                        </div>
                        <div style="display:flex;flex-direction:column;gap:6px">
                            <button class="filt-btn" style="font-size:11px" @click="editerProduit(p)">✏️
                                Modifier</button>
                            <button class="filt-btn" style="font-size:11px;color:var(--red)"
                                @click="supprimerProduit(p.id_produit)">🗑 Supprimer</button>
                            <span class="statut-badge" :class="p.stock_dispo > 0 ? 'livre' : 'en-cours'">
                                {{ p.stock_dispo > 0 ? 'En stock' : 'Rupture' }}
                            </span>
                        </div>
                    </div>
                </div>

                <!-- Formulaire création / édition -->
                <div v-if="vueVendeur === 'creer_produit'">
                    <h3 style="font-family:'Syne',sans-serif;font-size:16px;font-weight:700;margin-bottom:1rem">
                        {{ produitEnEdition ? '✏️ Modifier le produit' : '🍬 Nouveau produit' }}
                    </h3>

                    <div class="form-row">
                        <div class="form-group">
                            <label>Nom du produit</label>
                            <input v-model="formProduit.nom" placeholder="Bonbons fraise" />
                        </div>
                        <div class="form-group">
                            <label>Prix unitaire (€)</label>
                            <input v-model="formProduit.prix_unitaire" type="number" step="0.01" placeholder="2.50" />
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Description</label>
                        <textarea v-model="formProduit.description" placeholder="Décrivez votre produit..."
                            style="width:100%;border:1px solid #e8e8e0;border-radius:8px;padding:8px 10px;font-size:13px;font-family:'DM Sans',sans-serif;background:#faf8f5;resize:vertical;min-height:80px"></textarea>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Stock disponible</label>
                            <input v-model="formProduit.stock_dispo" type="number" placeholder="100" />
                        </div>
                        <div class="form-group">
                            <label>Catégorie</label>
                            <input v-model="formProduit.categorie" placeholder="Bonbons, Chocolats..." />
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Allergènes (séparés par des virgules)</label>
                        <input v-model="formProduit.allergenes" placeholder="Gluten, Lait, Noix..." />
                    </div>
                    <div class="form-group">
                        <label>images (placer une ou plusieur images)</label>
                        <input type="file" accept="image/png, image/jpeg" multiple ref="inputImages" />
                    </div>

                    <small v-if="erreurProduit" class="error-text">{{ erreurProduit }}</small>
                    <small v-if="successProduit" style="color:green;font-size:12px">{{ successProduit }}</small>

                    <div style="display:flex;gap:8px;margin-top:1rem">
                        <button class="submit-btn" style="flex:1" @click="sauvegarderProduit()">
                            {{ produitEnEdition ? 'Sauvegarder les modifications' : 'Créer le produit' }}
                        </button>
                        <button class="logout-btn" style="width:auto;padding:0 16px;margin-top:0"
                            @click="vueVendeur = 'mes_produits'">Annuler</button>
                    </div>
                </div>

                <button class="logout-btn" @click="deconnecter()">Se déconnecter</button>
            </div>

            <!-- Connecté → espace client -->
            <div v-else class="profile-card">
                <div class="profile-avatar">{{ client.email[0].toUpperCase() }}</div>
                <p class="profile-name">{{ client.email }}</p>
                <p class="profile-type">
                    <span class="statut-badge livre">🛍️ Client</span>
                </p>
                <div class="orders-section" style="margin-top:1.5rem">
                    <p class="orders-title">Mes commandes</p>
                    <p v-if="!commandesClient.length"
                        style="font-size:13px;color:#bbb;text-align:center;padding:1rem 0">
                        Aucune commande pour l'instant
                    </p>
                    <div v-for="cmd in commandesClient" :key="cmd.id_commande" class="order-row">
                        <div>
                            <p class="order-id">Commande #{{ cmd.id_commande }}</p>
                            <p class="order-date">{{ cmd.date_paiement }} — {{ cmd.resume }}</p>
                        </div>
                        <span class="statut-badge" :class="cmd.statut_commande === 'Livré' ? 'livre' : 'en-cours'">
                            {{ cmd.statut_commande }}
                        </span>
                    </div>
                </div>
                <button class="logout-btn" @click="deconnecter()">Se déconnecter</button>
            </div>
        </div>

        <!-- ══════════════════════════ MODAL DÉTAIL PRODUIT ══════════════════════ -->
        <div v-if="produitSelectionne" class="overlay" @click.self="produitSelectionne = null">
            <div class="detail-modal">
                <button class="close-x" @click="produitSelectionne = null">✕</button>
                <div class="detail-emoji">{{ produitSelectionne.lien_image }}</div>
                <h2>{{ produitSelectionne.nom }}</h2>
                <div class="detail-meta">
                    <span class="cat-pill">{{ produitSelectionne.libelle_categ }}</span>
                    <!-- Revendeur (relation vende du MCD) -->
                    <span class="meta-revendeur">{{ produitSelectionne.nom_entreprise }}</span>
                </div>
                <p class="detail-desc">{{ produitSelectionne.description }}</p>
                <div class="detail-tags">
                    <span class="tag">🌍 {{ produitSelectionne.libelle_ville }}, {{ produitSelectionne.libelle_pays
                        }}</span>
                    <span class="tag">Stock : {{ produitSelectionne.stock_dispo }}</span>
                    <!-- Allergènes (relation posede du MCD) -->
                    <span v-for="a in (produitSelectionne.allergenes ? produitSelectionne.allergenes.split(',') : [])"
                        :key="a" class="tag tag-aller">⚠️ {{ a.trim() }}</span>
                </div>
                <div class="detail-footer">
                    <span class="detail-price">{{ fmt(produitSelectionne.prix_unitaire) }}</span>
                    <button class="add-btn" :disabled="produitSelectionne.stock_dispo === 0"
                        @click="ajouterAuPanier(produitSelectionne); produitSelectionne = null">+ Ajouter au
                        panier</button>
                </div>
            </div>
        </div>

        <!-- ═══════════════════════════ PANNEAU PANIER ═══════════════════════════ -->
        <div class="side-panel" :class="{ open: panierOuvert }">
            <div class="panel-header">
                <h2>Panier</h2>
                <button class="close-btn" @click="panierOuvert = false">Fermer</button>
            </div>

            <p v-if="!lignesCommande.length" class="empty-cart">Votre panier est vide</p>

            <div v-else>
                <!-- Ligne_commande du MCD : id_ligne_commande, qte -->
                <div v-for="l in lignesCommande" :key="l.produit.id_produit" class="cart-item">
                    <div class="item-emoji">{{ l.produit.lien_image }}</div>
                    <div class="item-info">
                        <p class="item-name">{{ l.produit.nom }}</p>
                        <p class="item-price">{{ fmt(l.produit.prix_unitaire) }} / u</p>
                        <div class="qty-ctrl">
                            <button class="qty-btn" @click="changerQte(l.produit, -1)">−</button>
                            <span class="qty-val">{{ l.qte }}</span>
                            <button class="qty-btn" @click="changerQte(l.produit, 1)">+</button>
                        </div>
                    </div>
                    <span class="item-sub">{{ fmt(l.produit.prix_unitaire * l.qte) }}</span>
                </div>

                <!-- Méthode de livraison (relation livrer du MCD) -->
                <div class="form-group" style="margin-top:1rem">
                    <label>Méthode de livraison</label>
                    <select v-model="livraisonSelectionnee" class="livraison-select">
                        <option :value="0.50">Colissimo standard - 0,50 €</option>
                        <option :value="1.00">Chronopost express - 1,00 €</option>
                        <option :value="1.50">Retrait en point relais - 1,50 €</option>
                        <option :value="2.50">Livraison à domicile - 2,50 €</option>
                        <option :value="5.00">Livraison express en 24h - 5,00 €</option>
                    </select>
                </div>

                <div class="cart-summary">
                    <div class="summary-row"><span>Sous-total</span><span>{{ fmt(sousTotal) }}</span></div>
                    <div class="summary-row"><span>Livraison</span><span>{{ fmt(livraisonSelectionnee || 0) }}</span>
                    </div>
                    <div class="summary-row total"><span>Total</span><span>{{ fmt(total) }}</span></div>
                </div>
                <button class="checkout-btn" @click="ouvrirPaiement()">Passer la commande →</button>
            </div>
        </div>

        <!-- ══════════════════════════ PAGE PAIEMENT ══════════════════════════ -->
        <div v-if="vuePaiement" class="overlay" @click.self="vuePaiement = false">
            <div class="detail-modal" style="max-width:460px">
                <button class="close-x" @click="vuePaiement = false">✕</button>
                <h2 style="margin-bottom:1.2rem">💳 Paiement</h2>

                <div class="paiement-recap">
                    <p>Récapitulatif</p>
                    <div v-for="l in lignesCommande" :key="l.produit.id_produit" class="paiement-recap-ligne">
                        <span>{{ l.produit.nom }} x{{ l.qte }}</span>
                        <span>{{ fmt(l.produit.prix_unitaire * l.qte) }}</span>
                    </div>
                    <hr>
                    <div class="paiement-recap-ligne">
                        <span>Livraison</span>
                        <span>{{ fmt(livraisonSelectionnee || 0) }}</span>
                    </div>
                    <div class="paiement-recap-ligne total">
                        <span>Total</span>
                        <span>{{ fmt(total) }}</span>
                    </div>
                </div>

                <div class="form-group">
                    <label>Nom sur la carte</label>
                    <input v-model="formPaiement.nom_carte" placeholder="Jean Dupont" />
                </div>
                <div class="form-group">
                    <label>Carte bancaire</label>
                    <div id="card-element"
                        style="border:1px solid #e8e8e0; border-radius:8px; padding:10px; background:#faf8f5;"></div>
                </div>

                <small v-if="erreurPaiement" class="error-text">{{ erreurPaiement }}</small>
                <button class="checkout-btn" style="margin-top:1rem" @click="commander()">
                    Confirmer le paiement {{ fmt(total) }} →
                </button>
            </div>
        </div>
        <!-- ═══════════════════════════ MODAL CONFIRMATION ═══════════════════════ -->
        <div v-if="commandeConfirmee" class="overlay">
            <div class="detail-modal" style="text-align:center;max-width:320px">
                <div style="font-size:52px;margin-bottom:12px">🎉</div>
                <h2>Commande confirmée !</h2>
                <p style="font-size:13px;color:#888;margin:10px 0 1.5rem">Merci pour votre achat. Vous recevrez une
                    confirmation
                    par email.</p>
                <button class="checkout-btn" @click="commandeConfirmee = false">Continuer mes achats</button>
            </div>
        </div>
        <!-- ══════════════ BANDEAU COOKIES ══════════════ -->
        <div v-if="showCookies" class="cookie-banner">
            <div class="cookie-text">
                🍪 Ce site utilise des cookies pour gérer votre session de connexion.
                <a href="#" style="color:var(--accent);text-decoration:underline">En savoir plus</a>
            </div>
            <div class="cookie-actions">
                <button class="submit-btn" style="width:auto;padding:8px 20px"
                    @click="acceptCookies()">Accepter</button>
                <button class="logout-btn" style="width:auto;padding:8px 20px;margin-top:0"
                    @click="showCookies = false">Refuser</button>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    name: "App",

    data() {
        return {
            //interface 
            vue: "boutique",
            tri: "",
            filtreCat: "Tous",
            panierOuvert: false,
            produitSelectionne: null,
            commandeConfirmee: false,
            chargement: false,
            erreurSQL: null,
            vendeur: false,
            emailExiste: false,
            modeAuth: "login",

            //connexion clien + inactiviter 
            client: null,
            formLogin: {
                email: "",
                mdp: ""
            },
            erreurConnexion: "",
            inactivityTimer: null,
            dernierRefresh: null,
            //conextion coter vendeur
            vueVendeur: "mes_produits", // 'mes_produits' ou 'creer_produit'
            produitEnEdition: null,
            formProduit: {
                nom: "",
                description: "",
                prix_unitaire: "",
                stock_dispo: "",
                categorie: "",
                allergenes: "",
            },
            erreurProduit: "",
            successProduit: "",
            //payement
            vuePaiement: false,
            erreurPaiement: "",
            formPaiement: {
                nom_carte: "",
            },

            // Panier 
            lignesCommande: [],
            commandesClient: [],
            livraisonSelectionnee: null,
            // liste article
            resultatsSQL: [],

            //stripe
            stripe: null,
            cardElement: null,

            //cookies
            showCookies: !localStorage.getItem('cookies_accepted'),
        };
    },
    computed: {
        // Catégories uniques extraites des résultats SQL
        categories() {
            return [...new Set(this.resultatsSQL.map((p) => p.libelle_categ))];
        },

        // Filtrage + tri appliqués sur les résultats SQL
        produitsFiltres() {
            let liste = [...this.resultatsSQL];
            if (this.filtreCat !== "Tous") {
                liste = liste.filter((p) => p.libelle_categ === this.filtreCat);
            }
            if (this.tri === "prix-asc") liste.sort((a, b) => a.prix_unitaire - b.prix_unitaire);
            if (this.tri === "prix-desc") liste.sort((a, b) => b.prix_unitaire - a.prix_unitaire);
            if (this.tri === "nom") liste.sort((a, b) => a.nom.localeCompare(b.nom));
            return liste;
        },

        totalArticles() {
            return this.lignesCommande.reduce((s, l) => s + l.qte, 0);
        },
        sousTotal() {
            return this.lignesCommande.reduce((s, l) => s + l.produit.prix_unitaire * l.qte, 0);
        },
        total() {
            return this.sousTotal + (this.livraisonSelectionnee || 0);
        },
    },

    methods: {
        fmt(val) {
            return Number(val).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
        },

        async Afficher_article() {
            fetch("http://localhost:3000/article")
                .then(res => res.json())
                .then(data => {
                    this.resultatsSQL = data.map(p => ({
                        ...p,
                        nom: p.produit,
                        libelle_categ: p.categories,
                        nom_entreprise: p.revendeurs,
                    }));
                })
                .catch(err => {
                    this.erreurSQL = "Impossible de charger les articles : " + err.message;
                });
        },

        ouvrirDetail(p) {
            this.produitSelectionne = p;
        },
        // panier
        ajouterAuPanier(p) {
            const ligne = this.lignesCommande.find(l => l.produit.id_produit === p.id_produit);
            if (ligne) {
                ligne.qte++;
            } else {
                this.lignesCommande.push({ produit: p, qte: 1 });
            }
        },

        changerQte(produit, delta) {
            const ligne = this.lignesCommande.find(l => l.produit.id_produit === produit.id_produit);
            if (!ligne) return;
            ligne.qte += delta;
            if (ligne.qte <= 0) {
                this.lignesCommande = this.lignesCommande.filter(l => l.produit.id_produit !== produit.id_produit);
            }
        },

        //login
        Création_compte_vendeur(nom, prenom, email, adresse, pays, mdp, siret, entreprise) {
            const last_name = nom;
            const first_name = prenom;
            const mail = email;
            const adress = adresse
            const origine = pays;
            const password = mdp;
            const code_vendeur = siret;
            const companie = entreprise;
            const obj = {
                nom: last_name,
                prenom: first_name,
                email: mail,
                adresse: adress,
                pays: origine,
                mdp: password,
                siret: code_vendeur,
                entreprise: companie
            }
            fetch("http://localhost:3000/create_compte_vendeur", {
                method: "POST",
                credentials: 'include',
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(obj)
            })
                .then(res => {
                    if (res.status == 404) {
                        this.emailExiste = true;
                    } else {
                        this.emailExiste = false;
                    }
                })
        },
        création_compte_client(nom, prenom, email, adresse, pays, mdp) {
            const last_name = nom;
            const first_name = prenom;
            const mail = email;
            const adress = adresse
            const origine = pays;
            const password = mdp;
            const obj = {
                nom: last_name,
                prenom: first_name,
                email: mail,
                adresse: adress,
                pays: origine,
                mdp: password
            }

            fetch("http://localhost:3000/create_compte_client", {
                method: "POST",
                credentials: 'include',
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(obj)
            })
                .then(res => {
                    if (res.status == 404) {
                        this.emailExiste = true;
                    } else {
                        this.emailExiste = false;
                    }
                })
        },

        resetInactivityTimer() {
            clearTimeout(this.inactivityTimer);
            this.inactivityTimer = setTimeout(() => {
                this.deconnecter();
            }, 15 * 60 * 1000); // 15 min

            // Refresh seulement si le dernier refresh date de plus de 5 min
            const maintenant = Date.now();
            const cinqMinutes = 5 * 60 * 1000;

            if (!this.dernierRefresh || (maintenant - this.dernierRefresh) > cinqMinutes) {
                this.dernierRefresh = maintenant;
                fetch("http://localhost:3000/refresh", {
                    method: "POST",
                    credentials: "include"
                });
            }
        },

        async connexion() {
            this.erreurConnexion = "";

            if (!this.formLogin.email || !this.formLogin.mdp) {
                this.erreurConnexion = "Veuillez remplir tous les champs.";
                return;
            }

            try {
                const res = await fetch("http://localhost:3000/connexion", {
                    method: "POST",
                    credentials: "include",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(this.formLogin)
                });

                if (res.status === 401) {
                    this.erreurConnexion = "Email ou mot de passe incorrect.";
                    return;
                }
                if (!res.ok) {
                    this.erreurConnexion = "Erreur serveur, réessayez plus tard.";
                    return;
                }

                const data = await res.json();
                this.client = { email: data.email, type: data.type };
                this.resetInactivityTimer();
                this.vue = "boutique";

            } catch (err) {
                this.erreurConnexion = "Impossible de contacter le serveur.";
            }
        },
        deconnecter() {
            fetch("http://localhost:3000/logout", { method: "POST", credentials: "include" });
            this.client = null;
            this.commandesClient = [];
            this.vue = "boutique";
        },
        ouvrirPaiement() {
            if (!this.lignesCommande.length) return;

            if (!this.client) {
                // Redirige vers la page connexion
                this.vue = "compte";
                this.modeAuth = "login";
                this.panierOuvert = false;
                return;
            }

            this.erreurPaiement = "";
            this.vuePaiement = true;

            //stripe
            this.$nextTick(async () => {
                if (!this.stripe) {
                    const { loadStripe } = await import('@stripe/stripe-js');
                    this.stripe = await loadStripe('pk_test_51TcLZcPGfy5UHB6tUQ6rXcLCHONPERTqG0Z0OzlN5icUjSovXNRrmnXCUFmQzpCrvia3T16WeFGs7K7lmk90N94W00mjHUTed7');
                }
                const elements = this.stripe.elements();
                this.cardElement = elements.create('card');
                this.cardElement.mount('#card-element');
            });
        },


        async commander() {
            this.erreurPaiement = "";

            if (!this.formPaiement.nom_carte) {
                this.erreurPaiement = "Veuillez entrer le nom sur la carte.";
                return;
            }

            try {
                // 1. Demande un PaymentIntent à Node.js
                const resIntent = await fetch("http://localhost:3000/create-payment-intent", {
                    method: "POST",
                    credentials: "include",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ montant: this.total })
                });
                const { clientSecret } = await resIntent.json();

                // 2. Stripe confirme le paiement
                const { error, paymentIntent } = await this.stripe.confirmCardPayment(clientSecret, {
                    payment_method: {
                        card: this.cardElement,
                        billing_details: { name: this.formPaiement.nom_carte }
                    }
                });

                if (error) {
                    this.erreurPaiement = error.message;
                    return;
                }

                if (paymentIntent.status === 'succeeded') {
                    // 3. Paiement OK → insère la commande en BDD
                    const payload = {
                        lignes: this.lignesCommande.map(l => ({
                            id_produit: l.produit.id_produit,
                            qte: l.qte,
                        })),
                    };

                    const res = await fetch("http://localhost:3000/commande", {
                        method: "POST",
                        credentials: "include",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(payload),
                    });

                    if (!res.ok) throw new Error("Erreur serveur");

                    // Reset
                    this.lignesCommande = [];
                    this.panierOuvert = false;
                    this.vuePaiement = false;
                    this.formPaiement = { nom_carte: "" };
                    this.commandeConfirmee = true;
                }

            } catch (err) {
                this.erreurPaiement = "Erreur lors du paiement, réessayez.";
            }
        },
        editerProduit(p) {
            this.produitEnEdition = p;
            this.formProduit = {
                nom: p.nom,
                description: p.description || "",
                prix_unitaire: p.prix_unitaire,
                stock_dispo: p.stock_dispo,
                categorie: p.libelle_categ || "",
                allergenes: p.allergenes || "",
            };
            this.vueVendeur = 'creer_produit';
        },

        resetFormProduit() {
            this.produitEnEdition = null;
            this.formProduit = {
                nom: "",
                description: "",
                prix_unitaire: "",
                stock_dispo: "",
                categorie: "",
                allergenes: "",
            };
            this.erreurProduit = "";
            this.successProduit = "";
        },
        acceptCookies() {
            localStorage.setItem('cookies_accepted', 'true');
            this.showCookies = false;
        },

        async sauvegarderProduit() {
            this.erreurProduit = "";
            this.successProduit = "";

            if (!this.formProduit.nom || !this.formProduit.prix_unitaire || !this.formProduit.stock_dispo) {
                this.erreurProduit = "Veuillez remplir au moins le nom, le prix et le stock.";
                return;
            }

            // FormData pour pouvoir envoyer les fichiers
            const formData = new FormData();
            formData.append('nom', this.formProduit.nom);
            formData.append('prix_unitaire', this.formProduit.prix_unitaire);
            formData.append('stock_dispo', this.formProduit.stock_dispo);
            formData.append('description', this.formProduit.description || "");

            // Ajoute les images si il y en a
            const files = this.$refs.inputImages?.files;
            if (files) {
                for (const file of files) {
                    formData.append('images', file);
                }
            }

            try {
                const url = this.produitEnEdition
                    ? `http://localhost:3000/produit/${this.produitEnEdition.id_produit}`
                    : "http://localhost:3000/produit";

                const method = this.produitEnEdition ? "PUT" : "POST";

                const res = await fetch(url, {
                    method,
                    credentials: "include",
                    body: formData,
                });

                if (!res.ok) throw new Error("Erreur serveur");

                this.successProduit = this.produitEnEdition
                    ? "Produit modifié avec succès !"
                    : "Produit créé avec succès !";

                await this.Afficher_article();

                setTimeout(() => {
                    this.vueVendeur = 'mes_produits';
                    this.resetFormProduit();
                }, 1000);

            } catch (err) {
                this.erreurProduit = "Erreur lors de la sauvegarde.";
            }
        },
    },

    async mounted() {
        this.Afficher_article();

        // à suprimer
        this.commandesClient.push({
            id_commande: 1042,
            date_paiement: "2024-11-05",
            resume: "Miel de lavande bio x2, Bonbons fraise x1",
            statut_commande: "En cours"
        });

        // Vérifie si déjà connecté
        fetch("http://localhost:3000/refresh", { credentials: "include" })
            .then(res => { if (res.ok) return res.json(); })
            .then(data => {
                if (data) {
                    this.client = { email: data.email, type: data.type };
                    this.resetInactivityTimer();
                }
            });

        ["mousemove", "keydown", "click", "scroll"].forEach(event => {
            window.addEventListener(event, this.resetInactivityTimer);
        });
        this.resetInactivityTimer();
    },

    //anti bug avec le addEventListener dans mounted
    beforeUnmount() {
        ["mousemove", "keydown", "click", "scroll"].forEach(event => {
            window.removeEventListener(event, this.resetInactivityTimer);
        });
        clearTimeout(this.inactivityTimer);
    },
};
</script>

<style scoped>
/* ─── Fonts ─────────────────────────────────────────────────────────────── */
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;700&family=DM+Sans:ital,wght@0,400;0,500;1,400&display=swap');

* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

.app {
    font-family: 'DM Sans', sans-serif;
    background: #faf8f5;
    color: #1a1a1a;
    min-height: 100vh;
    max-width: 1100px;
    margin: 0 auto;
    padding: 1.25rem 1rem 4rem;
}

/* ─── Navbar ────────────────────────────────────────────────────────────── */
.navbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #1a1a1a;
    border-radius: 14px;
    padding: 0 1.5rem;
    height: 56px;
    margin-bottom: 1.5rem;
}

.logo {
    display: flex;
    align-items: center;
    gap: 8px;
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    font-size: 17px;
    color: #fff;
}

.logo-icon {
    font-size: 22px;
}

.nav-links {
    display: flex;
    gap: 4px;
}

.nav-links a {
    color: rgba(255, 255, 255, 0.55);
    font-size: 13px;
    padding: 6px 14px;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.15s;
}

.nav-links a:hover,
.nav-links a.active {
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
}

.cart-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #e8ff5e;
    border: none;
    border-radius: 999px;
    padding: 7px 16px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    color: #1a1a1a;
}

.cart-badge {
    background: #1a1a1a;
    color: #e8ff5e;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    padding: 1px 7px;
}

/* ─── Hero ───────────────────────────────────────────────────────────────── */
.hero {
    background: #1a1a1a;
    border-radius: 20px;
    padding: 3rem 2rem 2.5rem;
    margin-bottom: 1.75rem;
    position: relative;
    overflow: hidden;
}

.hero::before {
    content: '🍬🍫🍭🟡🐻';
    position: absolute;
    right: -20px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 90px;
    opacity: 0.08;
    letter-spacing: 8px;
    pointer-events: none;
}

.hero-eyebrow {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 2px;
    color: #e8ff5e;
    margin-bottom: 10px;
    font-weight: 500;
}

.hero-title {
    font-family: 'Syne', sans-serif;
    font-size: 42px;
    font-weight: 700;
    color: #fff;
    line-height: 1.1;
    margin-bottom: 1.5rem;
}

.hero-title em {
    color: #e8ff5e;
    font-style: normal;
}

.hero-badges {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
}

.hbadge {
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 999px;
    padding: 5px 14px;
    color: rgba(255, 255, 255, 0.7);
    font-size: 12px;
}

/* ─── Filtres ────────────────────────────────────────────────────────────── */
.filters-bar {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    align-items: center;
    margin-bottom: 1.25rem;
}

.filt-group {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
}

.filt-btn {
    background: #fff;
    border: 1px solid #e8e8e0;
    border-radius: 999px;
    padding: 6px 16px;
    font-size: 12px;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
    color: #666;
    transition: all 0.15s;
}

.filt-btn:hover {
    border-color: #1a1a1a;
    color: #1a1a1a;
}

.filt-btn.active {
    background: #1a1a1a;
    color: #e8ff5e;
    border-color: #1a1a1a;
}

.sort-select {
    margin-left: auto;
    background: #fff;
    border: 1px solid #e8e8e0;
    border-radius: 8px;
    padding: 6px 10px;
    font-size: 12px;
    font-family: 'DM Sans', sans-serif;
    color: #666;
    cursor: pointer;
}

/* ─── Grille produits ────────────────────────────────────────────────────── */
.products-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
    gap: 14px;
    margin-bottom: 2rem;
}

.product-card {
    background: #fff;
    border: 1px solid #f0ede8;
    border-radius: 16px;
    overflow: hidden;
    cursor: pointer;
    transition: all 0.2s;
}

.product-card:hover {
    border-color: #1a1a1a;
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.product-card.rupture {
    opacity: 0.5;
}

.product-img {
    height: 115px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 52px;
    background: #f7f5f0;
}

.product-body {
    padding: 12px;
}

.cat-pill {
    display: inline-block;
    background: #f0ede8;
    color: #888;
    font-size: 10px;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: .5px;
    padding: 2px 8px;
    border-radius: 999px;
    margin-bottom: 5px;
}

.product-name {
    font-size: 13px;
    font-weight: 500;
    margin-bottom: 3px;
    color: #1a1a1a;
}

.product-origin {
    font-size: 11px;
    color: #aaa;
    margin-bottom: 4px;
}

.allergene-tag {
    display: inline-block;
    background: #fffbeb;
    color: #92400e;
    font-size: 10px;
    padding: 2px 7px;
    border-radius: 999px;
    margin-bottom: 6px;
    border: 1px solid #fde68a;
}

.product-footer {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-top: 6px;
}

.product-price {
    font-size: 16px;
    font-weight: 700;
    color: #1a1a1a;
    font-family: 'Syne', sans-serif;
}

.stock-info {
    font-size: 10px;
    color: #bbb;
}

.stock-info.stock-zero {
    color: #f87171;
}

.add-btn {
    width: 100%;
    background: #1a1a1a;
    border: none;
    border-radius: 8px;
    color: #e8ff5e;
    font-size: 12px;
    font-weight: 500;
    font-family: 'DM Sans', sans-serif;
    padding: 7px 0;
    margin-top: 10px;
    cursor: pointer;
    transition: opacity 0.15s;
}

.add-btn:hover:not(:disabled) {
    opacity: 0.82;
}

.add-btn:disabled {
    background: #f0ede8;
    color: #bbb;
    cursor: not-allowed;
}

/* ─── État chargement / erreur ───────────────────────────────────────────── */
.etat-message {
    text-align: center;
    padding: 3rem;
    font-size: 14px;
    color: #aaa;
}

.etat-message.erreur {
    color: #ef4444;
}

/* ─── Overlay / Modals ───────────────────────────────────────────────────── */
.overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 300;
    display: flex;
    align-items: center;
    justify-content: center;
}

.detail-modal {
    background: #fff;
    border-radius: 20px;
    width: 420px;
    max-width: 94vw;
    padding: 1.75rem;
    position: relative;
}

.close-x {
    position: absolute;
    top: 14px;
    right: 16px;
    background: #f0ede8;
    border: none;
    border-radius: 999px;
    width: 28px;
    height: 28px;
    font-size: 13px;
    cursor: pointer;
    color: #666;
}

.detail-emoji {
    font-size: 64px;
    text-align: center;
    background: #f7f5f0;
    border-radius: 14px;
    padding: 1.25rem;
    margin-bottom: 1rem;
}

.detail-modal h2 {
    font-family: 'Syne', sans-serif;
    font-size: 20px;
    font-weight: 700;
    margin-bottom: 8px;
}

.detail-meta {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
}

.meta-revendeur {
    font-size: 12px;
    color: #aaa;
}

.detail-desc {
    font-size: 13px;
    color: #666;
    line-height: 1.65;
    margin-bottom: 14px;
}

.detail-tags {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-bottom: 18px;
}

.tag {
    font-size: 11px;
    padding: 4px 10px;
    border-radius: 999px;
    background: #f7f5f0;
    color: #888;
}

.tag-aller {
    background: #fffbeb;
    color: #92400e;
    border: 1px solid #fde68a;
}

.detail-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.detail-price {
    font-family: 'Syne', sans-serif;
    font-size: 26px;
    font-weight: 700;
    color: #1a1a1a;
}

.detail-modal .add-btn {
    width: auto;
    padding: 8px 20px;
}

/* ─── Panier latéral ─────────────────────────────────────────────────────── */
.side-panel {
    position: fixed;
    top: 0;
    right: 0;
    height: 100%;
    width: 330px;
    background: #fff;
    border-left: 1px solid #f0ede8;
    z-index: 200;
    transform: translateX(100%);
    transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    padding: 1.5rem;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 0;
}

.side-panel.open {
    transform: translateX(0);
}

.panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.25rem;
}

.panel-header h2 {
    font-family: 'Syne', sans-serif;
    font-size: 17px;
    font-weight: 700;
}

.close-btn {
    background: #f0ede8;
    border: none;
    border-radius: 8px;
    padding: 5px 12px;
    font-size: 12px;
    cursor: pointer;
    color: #666;
}

.empty-cart {
    text-align: center;
    color: #bbb;
    font-size: 13px;
    padding: 3rem 0;
}

.cart-item {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid #f7f5f0;
}

.item-emoji {
    font-size: 28px;
    background: #f7f5f0;
    border-radius: 10px;
    padding: 8px;
    flex-shrink: 0;
}

.item-info {
    flex: 1;
}

.item-name {
    font-size: 13px;
    font-weight: 500;
}

.item-price {
    font-size: 11px;
    color: #aaa;
    margin-top: 1px;
}

.qty-ctrl {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 6px;
}

.qty-btn {
    background: #f0ede8;
    border: none;
    border-radius: 6px;
    width: 24px;
    height: 24px;
    font-size: 15px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
}

.qty-val {
    font-size: 13px;
    font-weight: 500;
    min-width: 18px;
    text-align: center;
}

.item-sub {
    font-size: 13px;
    font-weight: 600;
    color: #1a1a1a;
    flex-shrink: 0;
}

.livraison-select {
    width: 100%;
    border: 1px solid #e8e8e0;
    border-radius: 8px;
    padding: 7px 10px;
    font-size: 13px;
    font-family: 'DM Sans', sans-serif;
    background: #fff;
    color: #1a1a1a;
    margin-top: 4px;
}

.cart-summary {
    background: #f7f5f0;
    border-radius: 12px;
    padding: 14px;
    margin: 1rem 0;
}

.summary-row {
    display: flex;
    justify-content: space-between;
    font-size: 13px;
    color: #888;
    margin-bottom: 6px;
}

.summary-row.total {
    font-size: 15px;
    font-weight: 700;
    color: #1a1a1a;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid #e8e8e0;
    margin-bottom: 0;
}

.checkout-btn {
    width: 100%;
    background: #1a1a1a;
    color: #e8ff5e;
    border: none;
    border-radius: 10px;
    padding: 12px;
    font-size: 14px;
    font-weight: 500;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
}

.checkout-btn:hover {
    opacity: 0.85;
}

/* ─── Compte ─────────────────────────────────────────────────────────────── */
.compte-view {
    display: flex;
    justify-content: center;
    padding: 2rem 0;
}

.auth-card {
    background: #fff;
    border: 1px solid #f0ede8;
    border-radius: 20px;
    padding: 2rem;
    width: 400px;
    max-width: 100%;
}

.auth-card h2 {
    font-family: 'Syne', sans-serif;
    font-size: 22px;
    font-weight: 700;
    margin-bottom: 1.5rem;
    text-align: center;
}

.form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
}

.form-group {
    margin-bottom: 12px;
}

.form-group label {
    font-size: 12px;
    color: #888;
    display: block;
    margin-bottom: 4px;
}

.form-group input,
.form-group select {
    width: 100%;
    border: 1px solid #e8e8e0;
    border-radius: 8px;
    padding: 8px 10px;
    font-size: 13px;
    font-family: 'DM Sans', sans-serif;
    background: #faf8f5;
    color: #1a1a1a;
}

.submit-btn {
    width: 100%;
    background: #1a1a1a;
    color: #e8ff5e;
    border: none;
    border-radius: 10px;
    padding: 11px;
    font-size: 14px;
    font-weight: 500;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
    margin-top: 4px;
}

.toggle-auth {
    display: block;
    text-align: center;
    font-size: 12px;
    color: #888;
    cursor: pointer;
    margin-top: 12px;
    text-decoration: underline;
}

.profile-card {
    background: #fff;
    border: 1px solid #f0ede8;
    border-radius: 20px;
    padding: 2rem;
    width: 440px;
    max-width: 100%;
    text-align: center;
}

.profile-avatar {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: #1a1a1a;
    color: #e8ff5e;
    font-family: 'Syne', sans-serif;
    font-weight: 700;
    font-size: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 10px;
}

.profile-name {
    font-family: 'Syne', sans-serif;
    font-size: 17px;
    font-weight: 700;
}

.profile-email {
    font-size: 13px;
    color: #aaa;
    margin-top: 2px;
    margin-bottom: 1.5rem;
}

.orders-section {
    text-align: left;
    border-top: 1px solid #f0ede8;
    padding-top: 1rem;
}

.orders-title {
    font-size: 13px;
    font-weight: 500;
    margin-bottom: 10px;
    color: #888;
    text-transform: uppercase;
    letter-spacing: .5px;
}

.order-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #f7f5f0;
    border-radius: 10px;
    padding: 10px 12px;
    margin-bottom: 8px;
}

.order-id {
    font-size: 13px;
    font-weight: 500;
}

.order-date {
    font-size: 11px;
    color: #aaa;
    margin-top: 2px;
}

.statut-badge {
    font-size: 11px;
    padding: 4px 10px;
    border-radius: 999px;
    font-weight: 500;
}

.statut-badge.en-cours {
    background: #eff6ff;
    color: #3b82f6;
}

.statut-badge.livre {
    background: #f0fdf4;
    color: #22c55e;
}

.logout-btn {
    width: 100%;
    background: #f0ede8;
    border: none;
    border-radius: 10px;
    padding: 10px;
    font-size: 13px;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
    margin-top: 1.25rem;
    color: #666;
}

.input-error {
    border: 2px solid red;
}

.error-text {
    color: red;
    font-size: 12px;
}

/* ─── Page paiement ──────────────────────────────────────────────────────── */
.paiement-recap {
    background: #f7f5f0;
    border-radius: 12px;
    padding: 14px;
    margin-bottom: 1.2rem;
}

.paiement-recap p {
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 8px;
    color: #1a1a1a;
}

.paiement-recap-ligne {
    display: flex;
    justify-content: space-between;
    font-size: 13px;
    color: #888;
    margin-bottom: 4px;
}

.paiement-recap-ligne.total {
    font-size: 15px;
    font-weight: 700;
    color: #1a1a1a;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid #e8e8e0;
    margin-bottom: 0;
}

.paiement-recap hr {
    border: none;
    border-top: 1px solid #e8e8e0;
    margin: 8px 0;
}

.carte-input-icon {
    position: relative;
}

.carte-input-icon input {
    padding-right: 36px;
}

.carte-input-icon span {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 16px;
    pointer-events: none;
}

.cookie-banner {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: #1a1a1a;
    border-top: 1px solid #e8ff5e;
    padding: 16px 32px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    z-index: 999;
    font-size: 13px;
    color: #fff;
    flex-wrap: wrap;
}

.cookie-text {
    flex: 1;
}

.cookie-actions {
    display: flex;
    gap: 10px;
}
</style>