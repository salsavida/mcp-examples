import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

const endpoint = new URL('https://mcp.salsavida.com/mcp');
const client = new Client({ name: 'salsa-vida-mcp-examples', version: '1.0.0' });

async function search(tool, args) {
  const reply = await client.callTool({ name: tool, arguments: args });
  if (reply.isError) {
    const detail = reply.content?.find(item => item.type === 'text')?.text;
    throw new Error(detail || `${tool} failed`);
  }
  const page = reply.structuredContent;
  if (!Array.isArray(page?.results)) {
    throw new Error(`${tool} returned an unexpected response`);
  }
  return page;
}

async function resolveLocation(query) {
  if (/^\d+$/.test(query)) return query;
  const page = await search('search_locations', { query, limit: 10 });
  if (page.results.length === 0) {
    throw new Error(`Salsa Vida found no matching location for "${query}".`);
  }
  if (page.results.length === 1 && !page.next_cursor) {
    return String(page.results[0].id);
  }
  const choices = page.results.map(place => {
    const names = [place.name, ...place.ancestors.map(parent => parent.name)];
    return `  ${place.id}  ${names.join(', ')}`;
  });
  throw new Error([
    'Several locations matched. Run again with a location ID or a more specific city and country.',
    ...choices
  ].join('\n'));
}

async function main(args) {
  if (![1, 3].includes(args.length) || !args[0].trim()) {
    throw new Error('Usage: node find-events.mjs "CITY COUNTRY" [YYYY-MM-DD YYYY-MM-DD]');
  }
  const [query, start, end] = args;
  const dates = start ? { date_from: start, date_to: end } : {};
  await client.connect(new StreamableHTTPClientTransport(endpoint));
  const location = await resolveLocation(query);
  const page = await search('search_events', { location, ...dates, limit: 5 });

  const output = {
    source: page.source,
    location: page.location.name,
    from: page.date_from,
    through: page.date_to,
    freshness_warning: page.freshness_warning,
    more_available: Boolean(page.next_cursor),
    events: page.results.map(event => ({
      title: event.title,
      start_date: event.start_date,
      end_date: event.end_date,
      source_url: event.canonical_url
    }))
  };
  console.log(JSON.stringify(output, null, 2));
}

try {
  await main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await client.close();
}
