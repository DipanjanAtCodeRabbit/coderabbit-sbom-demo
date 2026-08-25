const _ = require("lodash");
const parseArgs = require("minimist");
const underscore = require("underscore");
const Handlebars = require("handlebars");

function buildGreeting(name) {
  const template = { greeting: "Hello", name };
  return _.merge({}, template);
}

function renderGreeting(name) {
  const compiled = Handlebars.compile("{{greeting}}, {{name}}!");
  return compiled(buildGreeting(name));
}

function uniqueNames(names) {
  return underscore.uniq(names);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const name = args.name || "world";
  console.log(renderGreeting(name));
}

main();

module.exports = { buildGreeting, renderGreeting, uniqueNames };
