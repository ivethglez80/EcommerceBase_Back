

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