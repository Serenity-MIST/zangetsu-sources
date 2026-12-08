# Attribution and changes

This is an independent, experimental port, not an official Zangetsu, Yuzono, Keiyoushi, or CSX repository.

Anime parsing, VRF transformation, site definitions and direct-stream extraction are adapted from [Yuzono anime-extensions](https://github.com/yuzono/anime-extensions), notably AnikotoTheme.kt, AnikotoExtractor.kt, Anikoto.kt, AniWave.kt and KotoKai.kt, inspected 15 September 2026. Upstream README copyright: **Copyright 2015 Javier Tomás**. Credit also belongs to the Yuzono contributors, including the authors recorded in each source file's Git history.

Yuzono licenses this code under Apache License 2.0. See LICENSE.

Changes: translated Kotlin logic into standalone JavaScript for Zangetsu; replaced Jsoup with a small HTML tree parser; replaced Android networking and model objects with Zangetsu's fetch and JSON contracts; bundled shared logic per provider; bounded requests; omitted Android-only binary segment proxies, supplementary mapper sources, image merging, tracker integration and tracker-specific preference screens. Preserved explicit errors when a direct stream cannot be produced.

Zangetsu's public provider contract and JSON models were consulted for interoperability. No Zangetsu application code is bundled. Zangetsu is separately licensed under GPL-3.0.

The MegaPlay response decoding and URL-signing compatibility code follows the public web player's protocol observed at https://megaplay.buzz/lib/newclient.min.js and https://megaplay.buzz/lib/e1-player.min.js. The provider contains locally implemented cryptographic routines and does not download or execute those scripts at runtime.

## CineStream

`cine-core.js` is adapted from [SaurabhKaperwan/CSX](https://github.com/SaurabhKaperwan/CSX), commit `3bd036dee10fc4f7cf364ed3d50e6cf71563b4c0`, specifically CineStreamProvider.kt and the VaPlayer routine in CineStreamExtractors.kt, with API URLs from ApiConstants.kt. Credit: SaurabhKaperwan, Megix and CSX contributors. The upstream README licenses the extensions under GPL version 3 or later.

The modified `cine-core.js` and generated `serenity-cinestream.js` are distributed under **GPL-3.0-or-later**; see LICENSE-GPL-3.0. Shared Apache-2.0 helpers retain their license and notices within this combined provider. The three anime source bundles and their helpers remain Apache-2.0 (LICENSE).

Changes made 15 September 2026: translated Cinemeta catalog/search/detail/episodes and VaPlayer extraction into native JavaScript; preserved playback Referer and captions; added season-prefixed episode titles, settings, validation and bounded requests. This port includes movies and series using VaPlayer, not the entire upstream provider registry, anime mappings, torrent/debrid integrations or Android plugin UI. All corresponding editable source and build files are included in this repository.

## 0.2.4 backup providers

AnimeGG parsing and extraction are adapted from Yuzono AnimeGG.kt. Videasy's session/seed request and response protocol are adapted from Yuzono CinebyExtractor.kt and CinebyDto.kt, inspected at commit bcc555edec1d9e7cf416f681e1049f56a882c9d9. Upstream: https://github.com/yuzono/anime-extensions (Apache-2.0; Copyright 2015 Javier Tomás and contributors).

Changes: native JavaScript ports, English alias matching, ascending episodes, isolated settings, fresh session handling and a playback-header correction. Only the tested Yoru/CDN backend is included. AnimeGG remains Apache-2.0. The Videasy bundle combines Apache-2.0-derived extraction with the GPL-3.0-or-later CSX catalog helpers and is distributed under GPL-3.0-or-later. All editable sources and build files are supplied.

## AnimeDex 0.2.5

`animedex-core.js` is an original Apache-2.0 native adapter implementing the public catalog and player request/response protocol observed on https://animedex.fun in Chrome on 16 September 2026. No AnimeDex website application code is bundled or executed. AnimeDex and Luna remain third-party services. The provider preserves Luna proxy URLs and does not include the website's accounts, social features, ads, torrents, manga or embedded players.

## AnimeDex 0.2.6

The original adapter in `src/animedex-core.js` now implements the public MF, Kiwi, AVX, Luna, MegaPlay and VidNest response protocols observed on AnimeDex and VidNest on 16 September 2026. Website ordering and server names are retained for interoperability. No downloaded website scripts or advertising code are bundled or executed. Native extraction, validation and settings are locally implemented. The earlier statement that Luna proxy URLs are always preserved is superseded for Draco: its response supplies a directly playable original URL. See `docs/animedex-0.2.6.md`. Editable modules have moved to `src/`; their licenses are unchanged.

## 0.2.7

AnimeGG and AnimeDex code and bundles were removed at the repository owner's request. Their earlier credit entries and reports describe historical releases. The remaining anime adapter now preserves per-site alternate titles and performs season-aware result ranking. No application matching code is bundled. CineStream and Videasy runtime logic is unchanged.


## 0.2.8

Videasy was removed at the repository owner's request on 9 October 2026. Its earlier credits describe historical releases. `src/streamplay-core.js` and `serenity-streamplay.js` are native JavaScript adaptations of StreamPlay's Vidlink and VaPlayer routines by Phisher98, Hexated and contributors. The public upstream repository currently publishes compiled plugins; editable logic was inspected in the public source fork [Genxster1998/cloudstream-extensions-phisher](https://github.com/Genxster1998/cloudstream-extensions-phisher/tree/79c6e51f6ee4dadb73e341ce4a62cc4be21f4a7f/StreamPlay), commit `79c6e51f6ee4dadb73e341ce4a62cc4be21f4a7f`, and cross-checked against [upstream](https://github.com/phisher98/cloudstream-extensions-phisher) StreamPlay build 687. The upstream README specifies GPL version 3 or later. These modified combined bundles are GPL-3.0-or-later; see LICENSE-GPL-3.0.

Changes: native request and model contracts; current Vidlink qualities/captions parsing; preservation of signed URLs and playback headers; exact TMDB season/episode requests; parallel independent backends; bounded CDN HEAD checks; per-provider settings; Cinemeta catalogue helpers reused from the existing CSX-derived module. No Android plugin binary, remote website scripts, private credentials, torrents or debrid integrations are bundled. RiveStream candidates failed live access checks and are excluded. All editable ported code is included.

## 0.2.9

StreamPlay resolve timing was adjusted to fit Zangetsu's eight-second Auto Resolve budget: a shared request deadline, first successful backend, bounded parallel availability checks, short-lived metadata reuse, and language labels without additional playlist downloads. The existing backend request protocols and licences are unchanged. See docs/streamplay-0.2.9.md for verification scope.

## MovieBox 0.3.0

`moviebox-core.js` is adapted from [NivinCNC/CNCVerse-Cloud-Stream-Extension](https://github.com/NivinCNC/CNCVerse-Cloud-Stream-Extension), `MovieBoxProvider/src/main/kotlin/com/cncverse/MovieBoxProvider.kt` at the parent of commit `39858ac6319752331d9e6e08ea7cb93e2ab10a48` (the last public source, July 2026), which the repository then licensed under GPL version 3. Credit: NivinCNC and CNCVerse contributors.

The modified `moviebox-core.js` and generated `serenity-moviebox.js` are distributed under **GPL-3.0-or-later**; see LICENSE-GPL-3.0.

Changes made 9 December 2026: translated the request signing, catalogue rows, search, details, season lists and dubbed-audio handling into native JavaScript with locally implemented MD5 and HMAC-MD5; added a guest token, which the MovieBox API now requires. Playback and captions use the public MovieBox website endpoints (`/wefeed-h5api-bff/subject/play`, `/subject/caption` and `/detail`), because the app endpoint now returns only a short placeholder clip. Those endpoint names were identified from the published CNCVerse build; no code from that build is included. Removed the upstream advert page, Telegram pop-up, donation dialog and TMDB/Cinemeta enrichment. All corresponding editable source and build files are included in this repository.

StreamPlay and CineStream code and bundles were removed in 0.3.0 at the repository owner's request. Their earlier credit entries and reports describe historical releases.
