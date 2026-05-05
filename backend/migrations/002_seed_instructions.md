# First Barbearia Setup

## Step 1 — Run schema migration
Run `001_schema.sql` in Supabase SQL Editor.

## Step 2 — Create admin in Supabase Auth
Dashboard → Authentication → Users → Add user
Email: admin@barbearia.com / Password: <your password>
Note the user UUID.

## Step 3 — Insert barbearia
```sql
INSERT INTO barbearias (nome, cidade, telefone)
VALUES ('Barbearia do João', 'São Paulo', '(11) 99999-9999')
RETURNING id;
```
Note the barbearia_id.

## Step 4 — Insert admin user
```sql
INSERT INTO usuarios (id, barbearia_id, nome, perfil)
VALUES ('<user_id>', '<barbearia_id>', 'Admin', 'ADMIN');
```

## Step 5 — Run seed (services, horarios, test client, subscription)
```bash
cd backend
node -e "
require('dotenv').config();
const { seedBarbearia } = require('./src/modules/subscription/seedService');
seedBarbearia('<barbearia_id>').then(() => { console.log('Seed OK'); process.exit(0); });
"
```
Expected: Seed OK
