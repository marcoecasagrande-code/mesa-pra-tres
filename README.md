# Mesa pra Três

App para planejar idas a restaurantes (com destaque para os do Duo Gourmet) e avaliar depois, a três.
Mesmo modelo do app de treinos: site estático no GitHub Pages + Firebase (login Google + Firestore).

- `index.html`: o app.
- `firebase-sync.js`: login Google e sincronização em tempo real (coleções `mesa_restaurantes` e `mesa_config`, no mesmo projeto Firebase do app de treinos).
- `firestore-regras.txt`: o trecho que precisa entrar nas regras do Firestore para liberar o acesso.
- Os dados ficam no Firebase, não neste repositório.
