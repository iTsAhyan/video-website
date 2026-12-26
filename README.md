# Video Website — ভিডিও ও ছবি গ্যালারি

আলাদা **আপলোড পেজে** (`upload.html`) ভিডিও বা ছবির লিংক বসিয়ে আপলোড করলেই সেটা **index পেজের** গ্যালারিতে দেখায়। আপলোড শেষে index পেজেই ফিরিয়ে নেওয়া হয়।

**Live (GitHub Pages):** https://itsahyan.github.io/video-website/

## যা যা চলে

- YouTube লিংক (watch / shorts / live / youtu.be)
- Vimeo লিংক
- সরাসরি ভিডিও ফাইল: `.mp4` `.webm` `.mov` `.m4v` `.ogg`
- সরাসরি ছবির লিংক: `.jpg` `.png` `.webp` `.gif` `.avif` `.svg`
- ঐচ্ছিক শিরোনাম, সব/ভিডিও/ছবি ফিল্টার, শিরোনাম দিয়ে খোঁজা, মুছে ফেলা
- ভিডিওতে ক্লিক করলে পেজের ভেতরেই চলে, ছবিতে ক্লিক করলে বড় করে দেখায়
- ফোন ও কম্পিউটার দুটোতেই responsive

## সেভ কোথায় হয় — গুরুত্বপূর্ণ

GitHub Pages শুধু static পেজ চালায়, সেখানে সার্ভার/database নেই।
তাই GitHub Pages-এ আপলোড করা লিংক **ওই ব্রাউজারেই সেভ থাকে** (localStorage):
একই ফোন/ব্রাউজারে আবার খুললে গ্যালারি দেখা যাবে, কিন্তু অন্য মানুষ লিংক খুললে
তাদের গ্যালারি খালি থেকে শুরু হবে।

### সবার জন্য একই গ্যালারি চাইলে (ফ্রি)

এই repo-তেই Cloudflare Pages-এর জন্য তৈরি কোড আছে (`functions/api/media.js`)।
শুধু এটুকু করতে হবে:

1. Cloudflare Pages-এ নতুন project বানিয়ে এই GitHub repo connect করুন
   (framework preset: None, build command: খালি, output directory: `/`)।
2. Cloudflare dashboard-এ একটা KV namespace বানান।
3. Pages project-এর Settings → Bindings-এ KV namespace যোগ করুন,
   variable নাম দিন: `MEDIA_KV`
4. আবার deploy করুন।

তাহলেই আপলোড সার্ভারে সেভ হবে এবং লিংক যার কাছেই যাক, সবাই একই গ্যালারি
দেখতে পাবে। পেজ নিজে থেকেই বুঝে নেবে সার্ভার আছে কিনা — কোড বদলাতে হবে না।
পেজের উপরে ডানদিকে লেখা থাকে সেভ কোথায় হচ্ছে।

> খেয়াল রাখুন: সার্ভার মোডে লিংক জানা যে কেউ আপলোড/মুছতে পারবে।
> শুধু নিজে ব্যবহার করলে GitHub Pages মোডই নিরাপদ।

## ফাইল

- `index.html` — গ্যালারি পেজ (আপলোড করা ভিডিও/ছবি এখানে দেখায়)
- `upload.html` — আলাদা আপলোড পেজ (লিংক বসালে প্রিভিউসহ আপলোড)
- `functions/api/media.js` — Cloudflare Pages-এর shared-storage API (ঐচ্ছিক)
