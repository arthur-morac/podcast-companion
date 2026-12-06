# Podcast Companion — Brief Projet (MVP Footing)

> **Objectif** : Construire un outil personnel ultra-simple, testable dès le prochain footing avec un iPhone et des AirPods, pour écouter un podcast, poser des questions à la voix sur ce qu'on vient d'entendre et capturer des notes sans rien oublier.

---

## 1. Format choisi pour la v1
- **Web App mobile (PWA)** servie par un petit backend léger (Python/FastAPI ou Node), ajoutable sur l'écran d'accueil iPhone via Safari (*Partager → Sur l'écran d'accueil*).
- **Contrainte iOS assumée pour la v1** : en Web App Safari, il n'y a pas de bouton sur l'écran verrouillé ni d'app Apple Watch dédiée, et le micro nécessite d'avoir la page ouverte écran déverrouillé. L'interface de lecture doit donc proposer un **immense bouton tactile** (facile à toucher d'un coup d'œil en courant après déverrouillage Face ID).
- **Accès depuis l'iPhone pendant le footing** : prévoir un accès **HTTPS** (ex. ngrok, Cloudflare Tunnel, Tailscale, ou hébergement léger) car iOS Safari bloque l'accès au micro (`getUserMedia`) en HTTP sur une IP réseau.

---

## 2. Sourcing des podcasts & Transcriptions
- **Catalogue gratuit identique à Apple Podcasts** : l'utilisateur peut chercher un podcast par nom ou coller un lien Apple Podcasts (`podcasts.apple.com/...`).
- Le backend utilise l'API publique **iTunes Search / Lookup** pour récupérer l'URL officielle du **flux RSS public** et lister les épisodes (URL MP3 + métadonnées).
- **Transcript horodaté (préparé à la sélection de l'épisode)** :
  1. Vérifier d'abord si le flux RSS fournit déjà un transcript officiel (`<podcast:transcript>`).
  2. Sinon, transcrire l'épisode à la demande via **Deepgram** (ou Whisper) avec timestamps par phrase/segment, et mettre le transcript en cache local.

---

## 3. Fonctionnalités principales (v1)

### A. Onglet Lecteur ("En course")
- Lecteur audio fluide avec **timestamp exact** connu par l'app (Play/Pause, -15s/+30s, vitesse de lecture, Media Session API).
- **Gros bouton "Parler / Noter"** occupant une large zone en bas de l'écran :
  1. Met le podcast en pause ou baisse fortement le volume (**audio ducking**).
  2. Enregistre la question ou consigne vocale de l'utilisateur.
  3. Envoie à **Gemini API** (Google AI Studio) :
     - l'audio ou la transcription de la demande utilisateur,
     - le **contexte exact du transcript** (ex. les ~2–3 dernières minutes avant le timestamp actuel, plus un court résumé de l'épisode si utile).
  4. **Comportement de l'agent** :
     - Si c'est une **question** (*"C'est qui l'auteur qu'il vient de citer ?"*, *"Résume son point"*) → réponse courte, directe et naturelle lue à l'oral dans les écouteurs (via synthèse vocale gratuite iOS `speechSynthesis` pour démarrer, ou Deepgram Aura / TTS en option).
     - Si c'est une **demande de note** (*"Note cette idée"*, *"Retiens le chiffre sur..."*) → sauvegarde automatique d'une note propre avec le **timestamp exact** et l'extrait du transcript associé, puis courte confirmation vocale (*"Noté à 18:42"*).
  5. Reprend la lecture du podcast automatiquement.

### B. Onglet Notes & Historique
- Vue claire et organisée **par podcast, puis par épisode**.
- Pour chaque épisode :
  - Liste chronologique des **notes prises** (timestamp cliquable, idée reformulée, passage original du transcript).
  - Section **"Enseignements clés"** générée à partir des notes et/ou du transcript de l'épisode, pour garder une trace durable des derniers podcasts écoutés.
- Stockage local simple (JSON ou SQLite) + bouton de copie/export Markdown.

---

## 4. Stack & Clés API prévues
- **LLM (Cerveau de l'agent)** : **Gemini API** (Google AI Studio — niveau gratuit / très faible coût). *Note : utilise une clé API (`GEMINI_API_KEY`), pas l'abonnement grand public Gemini.*
- **Transcription (si absente du RSS)** : **Deepgram** (`DEEPGRAM_API_KEY`, crédits gratuits à l'inscription) — optionnel pour la voix de l'utilisateur si Gemini écoute directement le court clip audio, et optionnel pour la voix de réponse (TTS).
- **Principes de dev** : code simple, lisible, sans sur-ingénierie ni orchestrateur temps réel complexe (type WebRTC/LiveKit) pour cette v1.

---

## 5. Prompt prêt à copier pour démarrer dans le nouveau dossier

```text
Lis le fichier PROJECT_BRIEF.md dans ce workspace.
On démarre la v1 de Podcast Companion : un lecteur de podcast mobile (PWA iPhone) avec agent vocal contextuel et prise de notes horodatées pour courir avec des AirPods.
Avant de coder, vérifie avec moi :
1. Les clés API que j'ai déjà ou que je dois créer (Gemini API / Deepgram).
2. La stack exacte (ex. FastAPI + HTML/JS mobile simple) et comment je testerai en HTTPS depuis mon iPhone.
Puis propose-moi un plan en 4–5 étapes courtes pour avoir un premier prototype testable rapidement.
```
