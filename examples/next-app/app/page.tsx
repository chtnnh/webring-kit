export default function Page() {
  return (
    <main style={{ maxWidth: 680, margin: "4rem auto", fontFamily: "system-ui" }}>
      <h1>Next.js Example</h1>
      <webring-nav src="/rings/example.json" site="https://alice.example.com" random="true" />
    </main>
  );
}
