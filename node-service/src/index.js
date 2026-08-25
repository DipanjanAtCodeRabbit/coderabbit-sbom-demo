const _ = require("lodash");
const parseArgs = require("minimist");

function buildGreeting(name) {
  const template = { greeting: "Hello", name };
  return _.merge({}, template);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const name = args.name || "world";
  console.log(`${buildGreeting(name).greeting}, ${name}!`);
}

main();

module.exports = { buildGreeting };
