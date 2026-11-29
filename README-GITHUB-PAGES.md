# Full of Life — GitHub Pages package

A static, mobile-first website. This package is prepared for automatic deployment with GitHub Pages.

## Publish

Create a GitHub repository, push these files to the `main` branch, and choose **Settings → Pages → GitHub Actions** as the publishing source. The included workflow then publishes on each push. The project needs no build step or server.

## Before sharing

This package contains `pixel-avatar.png`, the pixel profile portrait used by the website. A public repository and Pages site make that image publicly accessible. Choose repository visibility deliberately before pushing.

The website stores journal entries, photos, and other app records in the visitor's own browser on their device; it does not upload those records to GitHub. Spotify setup must use the final Pages URL as its redirect URI in the Spotify developer app.
