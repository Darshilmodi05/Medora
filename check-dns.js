const dns = require('dns').promises;

async function check(host) {
  try {
    const addr = await dns.lookup(host);
    console.log(`✅ ${host} -> ${addr.address}`);
    return true;
  } catch (err) {
    console.log(`❌ ${host} -> ENOTFOUND`);
    return false;
  }
}

async function run() {
  const variations = [
    'ep-flat-cell-anqpn0o1-pooler.c-6.us-east-1.aws.neon.tech',
    'ep-flat-cell-anqpn0o1.c-6.us-east-1.aws.neon.tech',
    'ep-flat-cell-anqpn0o1-pooler.us-east-1.aws.neon.tech',
    'ep-flat-cell-anqpn0o1.us-east-1.aws.neon.tech',
    'api.c-6.us-east-1.aws.neon.tech',
    'ep-billowing-bar-anaw7bzl.us-east-1.aws.neon.tech'
  ];

  for (const v of variations) {
    await check(v);
  }
}

run();
