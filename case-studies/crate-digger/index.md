---
title: Crate Digger
slug: crate-digger
order: 1
status: published
description: A mobile-first prototype that lets record shoppers scan a record in the shop and see its details, tracklist and listening links on one page.
card_line: A mobile-first application designed to provide information about a music album.
thumb: images/thumbnail.png
mockup: phone
tagline: A phone app that turns a record's barcode into its tracklist and places to listen.
hero: images/scanner.png, images/album.png
hero_caption: From barcode to tracklist.
demo: https://cratediggerapp.lovable.app
---

## Overview

Crate Digger is a mobile-first app for people who collect vinyl records, CDs and cassette tapes. Scan an album's barcode to see its key details and links to hear it on streaming platforms.

## Problem

When I was younger, I'd spend hours going up and down the aisles of local antique and record shops. I'd often discover albums that looked interesting, but depending on the store, there was either no listening station or it was always occupied.

In order to listen to the songs on the album, I would need to open my phone, go to Spotify and manually type in the album name or artist, and if the album wasn't on there, I would repeat the process in another application.

> Doing it once or twice is no issue, but across hundreds of records, that time can quickly add up.

I built Crate Digger to remove the manual searching and make discovering new music easier. The best part of collecting physical media is discovering new music, and cutting out the time it takes to find a song makes that process more seamless.

## How It Works

These mockups are prototypes, not the final design. At this stage, I prioritized how the product works and where each component sits over visual polish.

<!-- Add pictures to this folder's images/ folder, then point to them below.
     If the file does not exist yet, a gray placeholder showing the label text is used. -->

![Home screen](images/home.png) **Open the scanner** Start on the home screen and press the scan button to start the camera.
![Scanner screen](images/scanner.png) **Scan the barcode** Capture the barcode of the physical media.
![Album screen](images/album.png) **Explore the album** Tap each toggle to see more.
- **Details** Release year, label, genre, format and catalog number.
- **Tracklist** The songs on the album, by side.
- **Available to Listen On** Only the streaming platforms that carry the album.
- **Scan** Press the scan button to open the scanner again.

## Roadmap

### Shipped

#### | | Scanner screen

#### | | Album page with tracklist and listen links

### In progress

#### | | Discogs API integration
Replace the hardcoded albums with real data from Discogs, using the scanned barcode.

### Up next

#### | | Manual lookup by catalog number
Type the catalog number when a record has no barcode. It runs through the same Discogs lookup and points to the exact release, so reissues and imports are told apart.
