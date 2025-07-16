

# 1. Levantar la base de datos
docker-compose up -d

# apagar la db
docker compose down

# 2. Generar el cliente Prisma
npx prisma generate

# 3. Aplicar migraciones
npx prisma migrate dev --name init


# revisar la db
npx prisma studio


# mailchimp:
A. Crear una cuenta en Mailchimp gratuita
Configurás una lista ("Audience").
Obtenés la API Key y el Audience ID (también llamado list_id).

Se encuentran en:
API key: ⚙️ Account → Extras → API Keys
Audience ID: Audience → Settings → Audience name and defaults
---------------

# cloudinary
obtener credenciales
-----------------


# api docs
http://localhost:3001/api/docs


# url de redireccion para google console para register con 0auth:
http://localhost:3001/auth/google/redirect



# entra en db
docker ps
docker exec -it NOMBRE_DEL_CONTENEDOR mysql -u root -p
root
USE mydb
SELECT * FROM Cart;
ALTER TABLE Cart AUTO_INCREMENT = 1;
exit


