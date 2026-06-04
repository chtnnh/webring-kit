# Ring Schema

A ring manifest must include:

- `version`
- `id`
- `name`
- `sites`

Each site must include:

- `id`
- `title`
- `url`

Example:

```json
{
  "version": 1,
  "id": "indie-devs",
  "name": "Indie Devs Webring",
  "sites": [
    {
      "id": "alice",
      "title": "Alice's Notes",
      "url": "https://alice.example.com"
    }
  ]
}
```

Only `http:` and `https:` URLs are accepted.
