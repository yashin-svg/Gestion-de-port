from rest_framework import serializers
from .models import Marchandise, Navire, Conteneur, Utilisateur

class MarchandiseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Marchandise
        fields = '__all__'

class NavireSerializer(serializers.ModelSerializer):
    class Meta:
        model = Navire
        fields = '__all__'

class ConteneurSerializer(serializers.ModelSerializer):
    class Meta:
        model = Conteneur
        fields = '__all__'

class UtilisateurSerializer(serializers.ModelSerializer):
    class Meta:
        model = Utilisateur
        fields = '__all__'