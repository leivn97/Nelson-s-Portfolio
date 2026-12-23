---
title: Crate Digger
slug: crate-digger
order: 1
status: published
description: A mobile-first prototype that lets record shoppers scan a record in the shop and see its details, tracklist and listening links on one page.
card_line: Scan a vinyl barcode and pull up the record details.
thumb: images/thumb.jpg
mockup: phone
---

## Overview

Crate Digger is a mobile-first app designed to tell you more about the physical music in your hands, whether it's a vinyl record, CD or cassette. Scan its barcode to get the album information, along with quick links to the music streaming platforms where the album is available.

## Problem

When I was younger, I would go to the local antique shop and spend an average of 3 hours going up and down the aisles, looking through each vendor's record collection for any album that looked interesting.

I had certain artists in mind, but I often came across artists I did not know. I could not listen to them because there were no listening stations (dedicated record players with headphones that let you play the vinyl).

To find out more, I had to open Spotify and search for the album. If it was not there, I would repeat the process on YouTube or SoundCloud.

Not a huge deal, right? But when you are looking through hundreds of records, it becomes very time-consuming.

## Flow

<!-- Add pictures to this folder's images/ folder, then point to them below.
     If the file does not exist yet, a gray placeholder showing the label text is used. -->

![Home screen](images/home.png) **Home.** Start here, then open the scanner.
![Scanner screen](images/scanner.png) **Scanner.** Capture the barcode on the record.
![Album screen](images/album.png) **Album.** Cover art, release year, label, genre, format, catalog number and tracklist by side, with listen links. Tap "Scan another" to keep digging.

## Roadmap

### To do

#### | Feature | Manual lookup by catalog number
Type the catalog number when a record has no barcode. It runs through the same Discogs lookup and points to the exact release, so reissues and imports are told apart.

### In progress

#### | Integration | Discogs API integration
Replace the hardcoded albums with real data from Discogs, using the scanned barcode.
