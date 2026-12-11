/* Gera o valor de ADMIN_PASSWORD_HASH a partir de uma senha digitada (não ecoa na tela).
   Uso: npm run hash-senha */
const readline = require("node:readline");
const { hashPassword } = require("../server/auth");

function ask(question) {
  return new Promise(resolve => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = s => { if (s.includes(question)) process.stdout.write(s); };
    rl.question(question, answer => { rl.close(); process.stdout.write("\n"); resolve(answer); });
  });
}

(async () => {
  const senha = await ask("Senha do portal: ");
  if (senha.length < 12) {
    console.error("Use ao menos 12 caracteres.");
    process.exit(1);
  }
  const confirma = await ask("Repita a senha: ");
  if (senha !== confirma) {
    console.error("As senhas não conferem.");
    process.exit(1);
  }
  console.log("\nADMIN_PASSWORD_HASH=" + hashPassword(senha));
})();
