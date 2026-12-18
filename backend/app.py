# ==================================================================
# ARQUIVO: backend/app.py  (o "servidor" de email, feito em Python)
#
# O que é: um servidor pequeno que recebe uma mensagem do formulário
# de contato e manda para o meu Gmail.
#
# IMPORTANTE pra eu lembrar: hoje o formulário do site NÃO usa este
# arquivo. Ele usa o serviço FormSubmit (veja assets/js/contact/form.js).
# Este servidor fica como plano B / para estudo e testes locais.
#
# Para rodar na minha máquina: veja o backend/README.md.
# ==================================================================
from fastapi import FastAPI,HTTPException
from pydantic import BaseModel, Field
from fastapi.middleware.cors import CORSMiddleware
import os
import smtplib
import ssl
from email.message import EmailMessage
from pathlib import Path
from dotenv import load_dotenv

# Aqui o programa lê o arquivo ".env" (que só existe no meu computador).
# É nele que ficam o meu email e a senha de app do Gmail.
# NUNCA colocar a senha escrita direto no código: o repositório é público!
load_dotenv(Path(__file__).resolve().parent / ".env")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    # Lista dos endereços que podem falar com este servidor.
    # Hoje só aceita o meu computador (localhost). Se um dia eu publicar
    # este servidor, preciso colocar aqui o endereço do site
    # (ex.: https://portifolinodev.vercel.app).
    allow_origins = [
        "http://127.0.0.1:5501",
        "http://localhost:5501",
    ],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)




# Página de teste: se eu abrir o endereço do servidor e aparecer
# "Pergaminho funcionando", é sinal de que ele está ligado.
@app.get('/')

def inicio():
    return {"mensagem" : 'Pergaminho funcionando'}

# As regras do que o visitante pode mandar (tamanho mínimo e máximo de cada
# campo). Se não cumprir, o servidor recusa sozinho.
class MensagemContato(BaseModel):
    name : str = Field(min_length=2, max_length= 150) 
    email : str = Field(min_length=3, max_length= 254)
    subject : str = Field(default='', max_length= 150)
    message : str = Field(min_length=10,max_length=5000 )

# Monta o email e envia pelo Gmail. A mensagem chega na minha própria caixa
# de entrada (From e To são o mesmo email).
def enviarEmail(dados: MensagemContato):
    usuario = os.getenv("SMTP_USER")
    senha = os.getenv("SMTP_PASSWORD")

    # Se faltar o email ou a senha no .env, o envio não funciona
    # (erro 503 = "serviço não configurado").
    if not usuario or not senha:
        raise HTTPException(
            status_code= 503,
            detail= 'Envio de Email não configurado',
        )
    carta = EmailMessage()
    carta['From'] = usuario
    carta['To']= usuario
    carta['Subject'] = 'Novo contato pelo portfólio'

    carta.set_content(
        f'Nome: {dados.name}\n'
        f'Email: {dados.email}\n'
        f'Assunto: {dados.subject or 'Não informado'}\n\n'
        f'{dados.message}'
        )

    # Tenta enviar pelo Gmail. Se der qualquer problema (senha errada, sem
    # internet...), avisa com erro 502 e NÃO mostra detalhes ao visitante.
    try:
        with smtplib.SMTP_SSL(
            "smtp.gmail.com",
            465, 
            context=ssl.create_default_context(),
            timeout=20, 
            ) as servidor:
                servidor.login(usuario, senha)
                servidor.send_message(carta)
    except(smtplib.SMTPException, OSError) as erro:
         print(f'falha no envio da mensagem : {type(erro).__name__}')
    
         raise HTTPException(
                status_code=502,
                detail="Não foi possível enviar o email.",
            ) from erro



# Rota que o formulário chamaria: recebe a mensagem e manda o email.
@app.post('/contato')

def receberContato(dados: MensagemContato):
    enviarEmail(dados)

    return {
        "mensagem": "Mensagem aceita pelo servidor de email.",
        "nome": dados.name,
    }
