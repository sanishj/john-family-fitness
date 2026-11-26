# John Family Fitness

The John family's training plans, workout check-ins and leaderboard.
Live at https://sanishj.github.io/john-family-fitness/ (the old `sean-training-program` address forwards here).

## Run it on your computer
```
npm run serve
```
Then open http://localhost:5500. Local runs use separate test records (`<name>-dev`) and show a red badge, so nothing you click touches real history.

For a fully fake setup (fake accounts, fake data), run `npm run emulators`, then `npm run seed`, and open http://localhost:5500/?emulator=1.

## Publish a change
```
git add -A
git commit -m "Describe the change"
git push
```
GitHub Pages updates the live site in about a minute.

## Who can sign in
Family members are listed in Firestore under `allowedUsers/{email}` (`memberId`, `role`), edited in the Firebase console. No emails live in this code. Security rules: `firestore.rules` (test with `npm run test:rules`, deploy with `npm run deploy:rules`).
