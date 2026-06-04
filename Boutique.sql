-- =========================
-- TABLE COMPTE
-- =========================
CREATE TABLE compte(
   id_compte INT AUTO_INCREMENT,
   nom VARCHAR(50) NOT NULL,
   prenom VARCHAR(50) NOT NULL,
   adresse VARCHAR(100),
   email VARCHAR(100) UNIQUE,
   mdp VARCHAR(256) NOT NULL,
   pays VARCHAR(50),
   type_compte VARCHAR(20),
   PRIMARY KEY(id_compte)
);

-- =========================
-- TABLE CLIENT
-- =========================
CREATE TABLE client(
   id_compte INT,
   mode_de_paiement VARCHAR(50),
   PRIMARY KEY(id_compte),
   FOREIGN KEY(id_compte) REFERENCES compte(id_compte)
);

-- =========================
-- TABLE REVENDEUR
-- =========================
CREATE TABLE revendeur(
   id_compte INT,
   siret VARCHAR(50) UNIQUE,
   nom_entreprise VARCHAR(100),
   paiement VARCHAR(50),
   PRIMARY KEY(id_compte),
   FOREIGN KEY(id_compte) REFERENCES compte(id_compte)
);

-- =========================
-- TABLE ALLERGENE
-- =========================
CREATE TABLE allergene(
   id_allergene INT AUTO_INCREMENT,
   nom_allergene VARCHAR(50),
   PRIMARY KEY(id_allergene)
);

-- =========================
-- TABLE PROVENANCE
-- =========================
CREATE TABLE provenance(
   id_provenance INT AUTO_INCREMENT,
   libelle_pays VARCHAR(50),
   libelle_ville VARCHAR(50),
   PRIMARY KEY(id_provenance)
);

-- =========================
-- TABLE METHODE LIVRAISON
-- =========================
CREATE TABLE methode_livraison(
   id_livraison INT AUTO_INCREMENT,
   libelle_livraison VARCHAR(50),
   tarif DECIMAL(4,2),
   PRIMARY KEY(id_livraison)
);

-- =========================
-- TABLE CATEGORIE
-- =========================
CREATE TABLE categorie(
   id_categorie INT AUTO_INCREMENT,
   libelle_categorie VARCHAR(50),
   PRIMARY KEY(id_categorie)
);

-- =========================
-- TABLE PRODUIT
-- =========================
CREATE TABLE produit(
   id_produit INT AUTO_INCREMENT,
   nom VARCHAR(100),
   description TEXT,
   stock_dispo INT DEFAULT 0,
   prix_unitaire DECIMAL(10,2) CHECK (prix_unitaire >= 0),
   id_provenance INT NOT NULL,
   PRIMARY KEY(id_produit),
   FOREIGN KEY(id_provenance) REFERENCES provenance(id_provenance)
);

-- =========================
-- TABLE COMMANDE
-- =========================
CREATE TABLE commande(
   id_commande INT AUTO_INCREMENT,
   date_paiement DATE,
   statut_commande VARCHAR(50),
   id_compte INT,
   PRIMARY KEY(id_commande),
   FOREIGN KEY(id_compte) REFERENCES client(id_compte)
);

-- =========================
-- TABLE LIGNE COMMANDE
-- =========================
CREATE TABLE ligne_commande(
   id_ligne_commande INT AUTO_INCREMENT,
   id_commande INT NOT NULL,
   id_produit INT NOT NULL,
   qte INT CHECK (qte > 0),
   PRIMARY KEY(id_ligne_commande),
   FOREIGN KEY(id_commande) REFERENCES commande(id_commande),
   FOREIGN KEY(id_produit) REFERENCES produit(id_produit)
);

-- =========================
-- TABLE IMAGE
-- =========================
CREATE TABLE image(
   id_image INT AUTO_INCREMENT,
   lien_image VARCHAR(255),
   id_produit INT NOT NULL,
   PRIMARY KEY(id_image),
   FOREIGN KEY(id_produit) REFERENCES produit(id_produit)
);

-- =========================
-- TABLE VENDRE
-- =========================
CREATE TABLE vendre(
   id_produit INT,
   id_compte INT,
   PRIMARY KEY(id_produit, id_compte),
   FOREIGN KEY(id_produit) REFERENCES produit(id_produit),
   FOREIGN KEY(id_compte) REFERENCES revendeur(id_compte)
);

-- =========================
-- TABLE POSSEDE
-- =========================
CREATE TABLE possede(
   id_produit INT,
   id_allergene INT,
   PRIMARY KEY(id_produit, id_allergene),
   FOREIGN KEY(id_produit) REFERENCES produit(id_produit),
   FOREIGN KEY(id_allergene) REFERENCES allergene(id_allergene)
);

-- =========================
-- TABLE LIVRER
-- =========================
CREATE TABLE livrer(
   id_produit INT,
   id_livraison INT,
   PRIMARY KEY(id_produit, id_livraison),
   FOREIGN KEY(id_produit) REFERENCES produit(id_produit),
   FOREIGN KEY(id_livraison) REFERENCES methode_livraison(id_livraison)
);

-- =========================
-- TABLE CATEGORISER
-- =========================
CREATE TABLE categoriser(
   id_produit INT,
   id_categorie INT,
   PRIMARY KEY(id_produit, id_categorie),
   FOREIGN KEY(id_produit) REFERENCES produit(id_produit),
   FOREIGN KEY(id_categorie) REFERENCES categorie(id_categorie)
);