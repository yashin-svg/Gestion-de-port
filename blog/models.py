from django.db import models

class Marchandise(models.Model):
    codeSH = models.CharField(max_length=100, default='', blank=True)
    designation = models.CharField(max_length=200)
    description = models.TextField(blank=True, default='')
    poids = models.FloatField(default=0, blank=True)
    statut = models.CharField(max_length=100, default='En attente', blank=True)
    client = models.CharField(max_length=200, blank=True, default='')
    navire = models.CharField(max_length=200, blank=True, default='')
    conteneur = models.CharField(max_length=200, blank=True, default='')
    date_ajout = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.designation

class Navire(models.Model):
    nom = models.CharField(max_length=200)
    immatriculation = models.CharField(max_length=100, blank=True, default='')
    pavillon = models.CharField(max_length=100, blank=True, default='')
    dateArrivee = models.CharField(max_length=100, blank=True, default='')
    dateDepart = models.CharField(max_length=100, blank=True, default='')

    def __str__(self):
        return self.nom

class Conteneur(models.Model):
    numero = models.CharField(max_length=100)
    capacite = models.CharField(max_length=100, blank=True, default='')
    navire = models.CharField(max_length=200, blank=True, default='')

    def __str__(self):
        return self.numero

class Utilisateur(models.Model):
    nom = models.CharField(max_length=100)
    prenom = models.CharField(max_length=100, blank=True, default='')
    email = models.CharField(max_length=200, blank=True, default='')
    telephone = models.CharField(max_length=50, blank=True, default='')
    role = models.CharField(max_length=100, default='Agent', blank=True)
    motDePasse = models.CharField(max_length=200, blank=True, default='')

    def __str__(self):
        return f"{self.nom} {self.prenom}"