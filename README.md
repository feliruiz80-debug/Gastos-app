# Gastos

App personal para anotar ingresos, gastos y pases entre cuentas, ver el saldo de cada una y seguir el presupuesto del mes.

## Qué hace

- Ingreso / sueldo, gasto o pase entre cuentas (efectivo, banco, billetera, tarjeta y ahorro).
- Categorías de uso diario: sueldo, super, alquiler, servicios, nafta, tarjeta y el resto.
- Presupuesto mensual por categoría de gasto.
- Saldo de cada cuenta, con saldo inicial.
- Historial con búsqueda y filtro por mes, tipo y cuenta.
- Gráfico de los últimos 6 meses.
- Ahorros: cada mes anotás cuánto guardaste y ves el acumulado.
- Los datos se guardan en Postgres (por usuario de Cursor) y se recuperan en otro dispositivo.
- También quedan en el navegador como caché. Se pueden exportar e importar en JSON.
- Se puede traer lo cargado en la [hoja pública](https://docs.google.com/spreadsheets/d/18TgchNsA-EMDeGPJdAB3WffqJ02viOL6/edit?gid=1335016283#gid=1335016283).

Al publicarla en Cursor con `cursor-app.json` (`database: postgres`) la plataforma crea la base y setea `DATABASE_URL`. El build corre `npm run migrate`. No hace falta contraseña: la app privada/team usa la sesión de Cursor.

## Cómo usarla

```bash
npm install
npm test
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).

En local, la identidad es simulada (`dev@example.com`) y los datos van a PGlite en `.data/pglite` si no hay `DATABASE_URL`.

En la hoja, `Movimientos` tiene ID, Fecha, Tipo, Categoría, Descripción, Monto, Cuenta y Notas. `Config` tiene las categorías, el presupuesto mensual y el saldo inicial de cada cuenta. **Traer de la hoja** suma esos movimientos y, si el presupuesto o el saldo inicial es distinto de cero, actualiza ese número. Lo que cargues solo en la app no se borra.

## Tecnologías

- Next.js, React y Tailwind CSS
- Postgres (PGlite en local)
- Identidad de Cursor (sin contraseña propia)
- Hosting previsto: Cursor Apps / Vercel
