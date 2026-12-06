import smtplib
from email.mime.text import MIMEText
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Marchandise, Navire, Conteneur, Utilisateur
from .serializers import (
    MarchandiseSerializer, NavireSerializer,
    ConteneurSerializer, UtilisateurSerializer
)

@api_view(['GET', 'POST'])
def marchandise_list(request):
    if request.method == 'GET':
        items = Marchandise.objects.all().order_by('-id')
        return Response(MarchandiseSerializer(items, many=True).data)
    elif request.method == 'POST':
        serializer = MarchandiseSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
def marchandise_detail(request, id):
    item = get_object_or_404(Marchandise, id=id)
    if request.method == 'GET':
        return Response(MarchandiseSerializer(item).data)
    elif request.method == 'PUT':
        serializer = MarchandiseSerializer(item, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    elif request.method == 'DELETE':
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

@api_view(['GET', 'POST'])
def navire_list(request):
    if request.method == 'GET':
        items = Navire.objects.all().order_by('-id')
        return Response(NavireSerializer(items, many=True).data)
    elif request.method == 'POST':
        serializer = NavireSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
def navire_detail(request, id):
    item = get_object_or_404(Navire, id=id)
    if request.method == 'GET':
        return Response(NavireSerializer(item).data)
    elif request.method == 'PUT':
        serializer = NavireSerializer(item, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    elif request.method == 'DELETE':
        if Conteneur.objects.filter(navire__iexact=item.nom).exists():
            return Response(
                {"error": "Impossible de supprimer ce navire car il contient un ou plusieurs conteneurs."},
                status=status.HTTP_400_BAD_REQUEST
            )
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

@api_view(['GET', 'POST'])
def conteneur_list(request):
    if request.method == 'GET':
        items = Conteneur.objects.all().order_by('-id')
        return Response(ConteneurSerializer(items, many=True).data)
    elif request.method == 'POST':
        serializer = ConteneurSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
def conteneur_detail(request, id):
    item = get_object_or_404(Conteneur, id=id)
    if request.method == 'GET':
        return Response(ConteneurSerializer(item).data)
    elif request.method == 'PUT':
        serializer = ConteneurSerializer(item, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    elif request.method == 'DELETE':
        if Marchandise.objects.filter(conteneur__iexact=item.numero).exists():
            return Response(
                {"error": "Impossible de supprimer ce conteneur car il contient une ou plusieurs marchandises."},
                status=status.HTTP_400_BAD_REQUEST
            )
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

@api_view(['GET', 'POST'])
def utilisateur_list(request):
    if request.method == 'GET':
        items = Utilisateur.objects.all().order_by('-id')
        return Response(UtilisateurSerializer(items, many=True).data)
    elif request.method == 'POST':
        serializer = UtilisateurSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
def utilisateur_detail(request, id):
    item = get_object_or_404(Utilisateur, id=id)
    if request.method == 'GET':
        return Response(UtilisateurSerializer(item).data)
    elif request.method == 'PUT':
        serializer = UtilisateurSerializer(item, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    elif request.method == 'DELETE':
        if 'client' in (item.role or '').lower():
            Marchandise.objects.filter(client__icontains=item.nom).delete()
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

@api_view(['POST'])
def send_email_api(request):
    to_email = str(request.data.get('toEmail') or '').strip()
    subject = str(request.data.get('subject') or '[PORTNET] Notification de Suivi')
    message_text = str(request.data.get('message') or 'Ceci est une notification automatique PORTNET.')

    if not to_email or '@' not in to_email:
        return Response({"error": "Adresse e-mail destinataire invalide."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        msg = MIMEText(message_text, 'plain', 'utf-8')
        msg['Subject'] = subject
        msg['From'] = 'PORTNET S.A. <drogbayashin@gmail.com>'
        msg['To'] = to_email

        server = smtplib.SMTP('smtp.gmail.com', 587, timeout=10)
        server.starttls()
        server.login('drogbayashin@gmail.com', 'jgwtayhfpbxtikwy')
        server.sendmail('drogbayashin@gmail.com', [to_email], msg.as_string())
        server.quit()

        return Response({
            "status": "success",
            "message": f"E-mail réel envoyé avec succès à {to_email}"
        })
    except (smtplib.SMTPException, OSError, Exception) as e:
        return Response({"status": "error", "message": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)