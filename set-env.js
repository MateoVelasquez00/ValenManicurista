const fs = require('fs');
const dir = './src/environments';

if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const targetPath = `${dir}/environment.ts`;
const envConfigFile = `export const environment = {
  production: true,
  supabaseUrl: '${process.env.SUPABASE_URL || ''}',
  supabaseAnonKey: '${process.env.SUPABASE_ANON_KEY || ''}',
  storageBucket: '${process.env.STORAGE_BUCKET || 'disenos-nails'}',
  whatsappNumber: '${process.env.WHATSAPP_NUMBER || ''}',
  currencyCode: 'COP',
  currencyLocale: 'es-CO'
};
`;

fs.writeFileSync(targetPath, envConfigFile);
console.log('Archivo environment.ts generado correctamente para producción.');