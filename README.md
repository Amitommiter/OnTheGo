# OnTheGo

OnTheGo is a coding practice website being built one feature at a time. The first version is a simple foundation page. Practice questions, a code editor, code execution, and guided hints will be added in later steps.

## Run the website on your computer

Install Node.js 22 or newer, then run:

```sh
npm ci
npm run dev
```

Open the local address printed by Vite in your browser. To prepare the production files locally, run `npm run build`. The generated files go into `dist/`.

## Branches and deployment

- `amit-local` is the working branch.
- `main` is the production branch.
- A pull request can create a temporary Firebase Hosting preview.
- Pushing a merge to `main` triggers the GitHub workflow that builds and deploys the website to Firebase Hosting project `onthego-64748`.

The Firebase project ID is public configuration. Deployment credentials are stored in a GitHub Actions secret, not in this repository.
