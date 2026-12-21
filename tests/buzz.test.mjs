import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { apply } from "../plugin.js";

function setup() {
  const active = { status: "ready", viewer: "a".repeat(64), origin: "https://kswave.communities.buzz.xyz" };
  let session = active, card, index = 0;
  const opened = [], state = [];
  const context = {
    relay: { snapshot: () => session },
    reflect: { get: () => ({ cardLifecycle: true, registerCard: c => card = c }) },
    navigation: { open: async target => opened.push(target) },
    react: {
      createElement: (type, props, ...children) => ({ type, props, children: children.flat() }),
      useSyncExternalStore: (_, read) => read(),
      useState(initial) {
        const key = index++;
        return [state[key] ?? initial, value => state[key] = value];
      }
    }
  };
  apply(context);
  function flatten(node) {
    return node?.type ? [node, ...node.children.flatMap(flatten)] : [];
  }
  return { card, active, opened, context, switchTo: value => session = value,
    render() { index = 0; return flatten(card.component()); } };
}

test("matches original artwork and opens 11 distinct scoped channels", async () => {
  const {card, render, opened, active} = setup();
  assert.equal(card.icon.props.src, "data:image/png;base64," +
    readFileSync(new URL("../docs/icon.png",import.meta.url),"base64"));
  assert.equal(card.state.snapshot().hidden, false);
  for (const b of render().filter(x => x.type === "button")) await b.props.onClick();
  assert.equal(new Set(opened.map(t => t.channelId)).size,11);
  for (const target of opened) {
    assert.deepEqual(target.scope,{communityOrigin:active.origin,viewer:active.viewer});
    assert.equal(target.kind,"conversation");
  }
});

test("switching communities hides the card and rejects stale clicks", async () => {
  const {card,active,switchTo,render,opened} = setup();
  const button = render().find(x=>x.type==="button");
  for (const patch of [{origin:active.origin+".example.org"},{status:"connecting"},{viewer:null}]) {
    switchTo({...active,...patch});
    assert.equal(card.state.snapshot().hidden,true);
    assert.deepEqual(render(),[]);
    await button.props.onClick();
  }
  switchTo({...active,viewer:"b".repeat(64)});
  await button.props.onClick();
  assert.equal(opened.length,0);
});

test("symptoms show relevant guidance and reset without posting", () => {
  const {render,opened}=setup();
  const select=render().find(x=>x.type==="select");
  const checks=[/analyzed track/,/queue|waveforms/,/override/,/Full Bleed/];
  assert.equal(select.children.length,5);
  for(const option of select.children.slice(1)){
    select.props.onChange({target:{value:option.props.value}});
    assert.match(render().find(x=>x.props?.role==="status").children[0],checks.shift());
  }
  select.props.onChange({target:{value:""}});
  assert.equal(render().some(x=>x.props?.role==="status"),false);
  assert.equal(opened.length,0);
});

test("navigation failure gives a useful message", async () => {
  const {context,render}=setup();
  context.navigation.open=async()=>{throw Error("offline")};
  await render().find(x=>x.type==="button").props.onClick();
  assert.match(render().find(x=>x.props?.role==="alert").children[0],/connection/);
});

test("install page targets the public plugin folder and keeps a manual fallback", () => {
  const read = path => readFileSync(new URL("../" + path, import.meta.url),"utf8");
  const page = read("docs/index.html");
  const url = new URL(page.match(/id="open" href="([^"]+)"/)[1].replaceAll("&amp;","&"));
  assert.equal(url.protocol,"buzz:");
  assert.equal(url.hostname,"plugin-install");
  assert.deepEqual(Object.fromEntries(url.searchParams),{
    repository:"https://github.com/potseeslc/buzz-ks-waveform",ref:"main"
  });
  assert.match(page,/Browse/);
  for (const path of ["README.md"]) {
    assert.ok(read(path).includes("](https://potseeslc.github.io/buzz-ks-waveform/)"));
  }
});
