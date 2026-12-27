# NEON RUMBLE — Credits and integration notes

Original game title: NEON RUMBLE  
Original repository: https://github.com/hao035414-cmyk/neon-rumble  
Original playable page: https://hao035414-cmyk.github.io/neon-rumble/  
Copyright notice from upstream LICENSE: Copyright (c) 2026 koma.  
Repository maintainer: hao035414-cmyk.  
License: MIT; see the unchanged LICENSE file in this directory.

NACH GAMES preserves the original title and upstream code. The added touch-control overlay is an integration layer that dispatches keyboard-equivalent events to the game's existing input manager.

The upstream README documents keyboard controls. The touch overlay is a proposed adaptation and must be tested on real Android and desktop browsers before merging to main. The game is self-hosted in this repository and loaded in a same-origin iframe, so the live upstream host's iframe policy is not relied upon.

This is a review branch only. Do not merge or deploy until technical testing and attribution review are complete.
