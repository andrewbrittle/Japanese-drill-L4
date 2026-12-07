// Service worker for the Japanese Drill app - opt-in only, via the "Work
// offline" setting in the app itself (see syncServiceWorkerRegistration() in
// index.html). Never registers itself; the app registers/unregisters it.
//
// Strategy: network-first, cache-fallback, for every GET request. Online
// users always get the freshest version (this app's biggest strength has
// always been instant reload-to-see-changes, and this preserves that) -
// the cache is only ever used when the network request actually fails,
// i.e. genuinely offline.
//
// CACHE_VERSION changes with every release, so old cached files get cleared
// out and replaced next time an offline-enabled user is back online (a
// version that didn't change is how a PWA ends up stuck showing a stale
// copy). publish.sh fills in the version below from ja/VERSION (30 Nov 2026) -
// nothing to bump here.
// LEVEL 4 APP: its own cache prefix, jpl4-. The Level 3 app (same web
// address) deletes every cache starting jp-drill- except its own, and this
// app deletes only jpl4- ones, so neither clears the other's offline copy.
const CACHE_VERSION = 'jpl4-v261207-001';

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './core/builder.js',
  './core/core.js',
  './core/picker.js',
  './core/playthrough.js',
  './core/progress.js',
  './core/questions.js',
  './core/text.js',
  './ja/app.js',
  './ja/builder.js',
  './ja/daily.js',
  './ja/forms.js',
  './ja/grammar.js',
  './ja/guides.js',
  './ja/kana-strokes.js',
  './ja/kana.js',
  './ja/kanji-500.js',
  './ja/kanji-seen.js',
  './ja/kanji.js',
  './ja/legacy.js',
  './ja/notes.js',
  './ja/numbers.js',
  './ja/pictures.js',
  './ja/questions.js',
  './ja/reading.js',
  './ja/readit.js',
  './ja/sentences.js',
  './ja/text-en.js',
  './ja/vocab.js',
  './lang/ja.js',
  './ui/en.js',
  './changelog.html',
  './instructions.html',
  './japanese-vs-english-notes.html',
  './sentence-structure-notes.html',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512-maskable.png',
  './icons/icon-512.png',
  './fonts/BizUDPGothic-Regular.ttf',
  './images/adjectives/amazing.webp',
  './images/adjectives/bad.webp',
  './images/adjectives/big.webp',
  './images/adjectives/black.webp',
  './images/adjectives/blue.webp',
  './images/adjectives/boring.webp',
  './images/adjectives/brown.webp',
  './images/adjectives/busy.webp',
  './images/adjectives/cheap.webp',
  './images/adjectives/clean.webp',
  './images/adjectives/cold-to-touch.webp',
  './images/adjectives/cold-weather.webp',
  './images/adjectives/convenient.webp',
  './images/adjectives/cool.webp',
  './images/adjectives/cute.webp',
  './images/adjectives/delicious.webp',
  './images/adjectives/difficult.webp',
  './images/adjectives/dirty.webp',
  './images/adjectives/dislike.webp',
  './images/adjectives/easy.webp',
  './images/adjectives/energetic.webp',
  './images/adjectives/expensive.webp',
  './images/adjectives/famous.webp',
  './images/adjectives/free-time.webp',
  './images/adjectives/fun.webp',
  './images/adjectives/good.webp',
  './images/adjectives/green.webp',
  './images/adjectives/grey.webp',
  './images/adjectives/handsome.webp',
  './images/adjectives/happy.webp',
  './images/adjectives/hate.webp',
  './images/adjectives/hot-to-touch.webp',
  './images/adjectives/hot-weather.webp',
  './images/adjectives/inconvenient.webp',
  './images/adjectives/indigo.webp',
  './images/adjectives/interesting.webp',
  './images/adjectives/kind.webp',
  './images/adjectives/like.webp',
  './images/adjectives/lively.webp',
  './images/adjectives/long.webp',
  './images/adjectives/love.webp',
  './images/adjectives/lovely.webp',
  './images/adjectives/low.webp',
  './images/adjectives/new.webp',
  './images/adjectives/old.webp',
  './images/adjectives/orange.webp',
  './images/adjectives/pink.webp',
  './images/adjectives/purple.webp',
  './images/adjectives/quiet.webp',
  './images/adjectives/red.webp',
  './images/adjectives/sad.webp',
  './images/adjectives/short.webp',
  './images/adjectives/small.webp',
  './images/adjectives/tall.webp',
  './images/adjectives/tastes-bad.webp',
  './images/adjectives/tough.webp',
  './images/adjectives/white.webp',
  './images/adjectives/yellow.webp',
  './images/animals/animals-group.webp',
  './images/animals/bear.webp',
  './images/animals/bird.webp',
  './images/animals/black-kite.webp',
  './images/animals/boar.webp',
  './images/animals/cat.webp',
  './images/animals/chicken.webp',
  './images/animals/cow.webp',
  './images/animals/crow.webp',
  './images/animals/deer.webp',
  './images/animals/dog.webp',
  './images/animals/dragon.webp',
  './images/animals/elephant.webp',
  './images/animals/frog.webp',
  './images/animals/giraffe.webp',
  './images/animals/hamster.webp',
  './images/animals/horse.webp',
  './images/animals/lion.webp',
  './images/animals/monkey.webp',
  './images/animals/mouse.webp',
  './images/animals/panda.webp',
  './images/animals/pet.webp',
  './images/animals/pig.webp',
  './images/animals/rabbit.webp',
  './images/animals/sheep.webp',
  './images/animals/snake.webp',
  './images/animals/tiger.webp',
  './images/animals/wolf.webp',
  './images/events/autumn-leaves.webp',
  './images/events/birthday.webp',
  './images/events/christmas.webp',
  './images/events/easter.webp',
  './images/events/festival.webp',
  './images/events/flower-viewing.webp',
  './images/events/halloween.webp',
  './images/events/moon-viewing.webp',
  './images/events/new-year.webp',
  './images/events/valentine.webp',
  './images/food/apple.webp',
  './images/food/banana.webp',
  './images/food/beef.webp',
  './images/food/beer.webp',
  './images/food/black-tea.webp',
  './images/food/bread.webp',
  './images/food/breakfast.webp',
  './images/food/buffet.webp',
  './images/food/cake.webp',
  './images/food/cereal.webp',
  './images/food/chicken.webp',
  './images/food/chocolate.webp',
  './images/food/coffee.webp',
  './images/food/cream-puff.webp',
  './images/food/crisps.webp',
  './images/food/croquette.webp',
  './images/food/curry.webp',
  './images/food/dorayaki.webp',
  './images/food/drinks.webp',
  './images/food/egg.webp',
  './images/food/egg-sandwich.webp',
  './images/food/fish.webp',
  './images/food/food.webp',
  './images/food/french-fries.webp',
  './images/food/fruit.webp',
  './images/food/grapes.webp',
  './images/food/green-tea.webp',
  './images/food/gyoza.webp',
  './images/food/ham-sandwich.webp',
  './images/food/hamburger.webp',
  './images/food/iced-coffee.webp',
  './images/food/juice.webp',
  './images/food/marshmallows.webp',
  './images/food/meat.webp',
  './images/food/milk.webp',
  './images/food/miso.webp',
  './images/food/natto.webp',
  './images/food/octopus.webp',
  './images/food/omelette.webp',
  './images/food/onigiri.webp',
  './images/food/pancakes.webp',
  './images/food/pasta.webp',
  './images/food/pepper.webp',
  './images/food/pizza.webp',
  './images/food/pork.webp',
  './images/food/prawn.webp',
  './images/food/ramen.webp',
  './images/food/rice.webp',
  './images/food/sake.webp',
  './images/food/salad.webp',
  './images/food/salt.webp',
  './images/food/sandwich.webp',
  './images/food/shellfish.webp',
  './images/food/soba.webp',
  './images/food/soft-serve.webp',
  './images/food/soup.webp',
  './images/food/soy-sauce.webp',
  './images/food/spaghetti.webp',
  './images/food/sports-drink.webp',
  './images/food/squid.webp',
  './images/food/steak.webp',
  './images/food/strawberry-shortcake.webp',
  './images/food/sushi.webp',
  './images/food/tempura.webp',
  './images/food/toast.webp',
  './images/food/tofu.webp',
  './images/food/tonkotsu.webp',
  './images/food/tuna-sandwich.webp',
  './images/food/udon.webp',
  './images/food/vegetables.webp',
  './images/food/water.webp',
  './images/food/watermelon.webp',
  './images/food/wine.webp',
  './images/food/yakitori.webp',
  './images/food/yoghurt.webp',
  './images/items/bath.webp',
  './images/items/homework.webp',
  './images/items/letter.webp',
  './images/items/palette.webp',
  './images/items/photograph.webp',
  './images/items/robot.webp',
  './images/items/x-ray.webp',
  './images/jobs/accountant.webp',
  './images/jobs/architect.webp',
  './images/jobs/banker.webp',
  './images/jobs/civil-servant.webp',
  './images/jobs/company-employee.webp',
  './images/jobs/designer.webp',
  './images/jobs/doctor.webp',
  './images/jobs/engineer.webp',
  './images/jobs/florist.webp',
  './images/jobs/lawyer.webp',
  './images/jobs/manga-artist.webp',
  './images/jobs/musician.webp',
  './images/jobs/nurse.webp',
  './images/jobs/nursery-teacher.webp',
  './images/jobs/office-worker.webp',
  './images/jobs/painter.webp',
  './images/jobs/pastor.webp',
  './images/jobs/pharmacist.webp',
  './images/jobs/police-officer.webp',
  './images/jobs/priest.webp',
  './images/jobs/researcher.webp',
  './images/jobs/secretary.webp',
  './images/jobs/security-guard.webp',
  './images/jobs/shop-assistant.webp',
  './images/jobs/student.webp',
  './images/jobs/teacher.webp',
  './images/leisure/game.webp',
  './images/leisure/high-five.webp',
  './images/leisure/music.webp',
  './images/leisure/party.webp',
  './images/leisure/selfie.webp',
  './images/leisure/tennis.webp',
  './images/leisure/walk.webp',
  './images/nature/cherry-blossom.webp',
  './images/nature/flower.webp',
  './images/nature/mount-fuji.webp',
  './images/nature/rainbow.webp',
  './images/nature/rose.webp',
  './images/nature/sea.webp',
  './images/objects/bag.webp',
  './images/objects/ballpoint-pen.webp',
  './images/objects/battery.webp',
  './images/objects/belt.webp',
  './images/objects/bin.webp',
  './images/objects/book.webp',
  './images/objects/business-card.webp',
  './images/objects/calendar.webp',
  './images/objects/calligraphy-brush.webp',
  './images/objects/camera.webp',
  './images/objects/candle.webp',
  './images/objects/card.webp',
  './images/objects/cd.webp',
  './images/objects/chair.webp',
  './images/objects/chopstick-rest.webp',
  './images/objects/chopsticks.webp',
  './images/objects/chrysanthemum.webp',
  './images/objects/cigarettes.webp',
  './images/objects/cling-film.webp',
  './images/objects/clothes.webp',
  './images/objects/coasters.webp',
  './images/objects/coat.webp',
  './images/objects/computer.webp',
  './images/objects/cup.webp',
  './images/objects/desk.webp',
  './images/objects/dictionary.webp',
  './images/objects/doll.webp',
  './images/objects/dress.webp',
  './images/objects/electric-fan.webp',
  './images/objects/envelope.webp',
  './images/objects/eraser.webp',
  './images/objects/fork.webp',
  './images/objects/fridge.webp',
  './images/objects/hair.webp',
  './images/objects/handkerchief.webp',
  './images/objects/hat.webp',
  './images/objects/hole-punch.webp',
  './images/objects/hoodie.webp',
  './images/objects/ice.webp',
  './images/objects/jeans.webp',
  './images/objects/key.webp',
  './images/objects/keyring.webp',
  './images/objects/kitchen-knife.webp',
  './images/objects/knife.webp',
  './images/objects/luggage.webp',
  './images/objects/magazine.webp',
  './images/objects/map.webp',
  './images/objects/mechanical-pencil.webp',
  './images/objects/medicine.webp',
  './images/objects/memo.webp',
  './images/objects/mobile-phone.webp',
  './images/objects/money.webp',
  './images/objects/mug.webp',
  './images/objects/necktie.webp',
  './images/objects/newspaper.webp',
  './images/objects/notebook.webp',
  './images/objects/ornament.webp',
  './images/objects/painting.webp',
  './images/objects/paper.webp',
  './images/objects/pen.webp',
  './images/objects/pencil.webp',
  './images/objects/phone-case.webp',
  './images/objects/pizza-cutter.webp',
  './images/objects/plastic-bag.webp',
  './images/objects/plastic-bottle.webp',
  './images/objects/plate.webp',
  './images/objects/playing-cards.webp',
  './images/objects/pocket-diary.webp',
  './images/objects/potted-plant.webp',
  './images/objects/pouch.webp',
  './images/objects/present.webp',
  './images/objects/pushchair.webp',
  './images/objects/pyjamas.webp',
  './images/objects/radio.webp',
  './images/objects/reusable-bag.webp',
  './images/objects/scissors.webp',
  './images/objects/shirt.webp',
  './images/objects/shoes.webp',
  './images/objects/soap.webp',
  './images/objects/socket.webp',
  './images/objects/socks.webp',
  './images/objects/spoon.webp',
  './images/objects/stapler.webp',
  './images/objects/stickers.webp',
  './images/objects/sticky-tape.webp',
  './images/objects/sweets.webp',
  './images/objects/tablet.webp',
  './images/objects/teddy-bear.webp',
  './images/objects/telephone.webp',
  './images/objects/television.webp',
  './images/objects/tongs.webp',
  './images/objects/towel.webp',
  './images/objects/tumbler.webp',
  './images/objects/umbrella.webp',
  './images/objects/vending-machine.webp',
  './images/objects/wallet.webp',
  './images/objects/watch.webp',
  './images/objects/wine-glass.webp',
  './images/places/house.webp',
  './images/places/office-building.webp',
  './images/seasons/autumn.webp',
  './images/seasons/spring.webp',
  './images/seasons/summer.webp',
  './images/seasons/winter.webp',
  './images/transport/bicycle.webp',
  './images/transport/bullet-train.webp',
  './images/transport/bus.webp',
  './images/transport/car.webp',
  './images/transport/helicopter.webp',
  './images/transport/lorry.webp',
  './images/transport/motorbike.webp',
  './images/transport/plane.webp',
  './images/transport/ship.webp',
  './images/transport/taxi.webp',
  './images/transport/train.webp',
  './images/transport/underground-train.webp',
  './images/verbs/borrow.webp',
  './images/verbs/buy.webp',
  './images/verbs/come.webp',
  './images/verbs/cut.webp',
  './images/verbs/drink.webp',
  './images/verbs/eat.webp',
  './images/verbs/enter.webp',
  './images/verbs/erase.webp',
  './images/verbs/exercise.webp',
  './images/verbs/finish.webp',
  './images/verbs/forget.webp',
  './images/verbs/get-up.webp',
  './images/verbs/give.webp',
  './images/verbs/give-back.webp',
  './images/verbs/go.webp',
  './images/verbs/go-home.webp',
  './images/verbs/interpret.webp',
  './images/verbs/learn.webp',
  './images/verbs/lend.webp',
  './images/verbs/listen.webp',
  './images/verbs/meet.webp',
  './images/verbs/phone.webp',
  './images/verbs/pick-fruit.webp',
  './images/verbs/play.webp',
  './images/verbs/read.webp',
  './images/verbs/receive.webp',
  './images/verbs/rest.webp',
  './images/verbs/send.webp',
  './images/verbs/sing.webp',
  './images/verbs/sleep.webp',
  './images/verbs/smoke.webp',
  './images/verbs/study.webp',
  './images/verbs/swim.webp',
  './images/verbs/take-photo.webp',
  './images/verbs/teach.webp',
  './images/verbs/translate.webp',
  './images/verbs/watch.webp',
  './images/verbs/work.webp',
  './images/verbs/write.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) =>
      // Cache each URL independently rather than cache.addAll(), which is
      // all-or-nothing - if even one asset fails (a 404, not deployed yet,
      // momentarily flaky signal), addAll rejects and NOTHING gets cached,
      // not even index.html. That silently defeats the entire feature.
      // Caching one at a time means a single bad asset can't take index.html
      // down with it.
      Promise.all(
        // { cache: 'reload' } (2026-10-24, from the Portuguese app): GitHub
        // Pages lets browsers reuse a file for 10 minutes, so a plain add()
        // straight after a release could fill the NEW cache with OLD files.
        PRECACHE_URLS.map((url) => cache.add(new Request(url, { cache: 'reload' })).catch(() => {
          // This one asset didn't cache - the fetch handler below still
          // opportunistically caches things as they're actually used, so
          // partial coverage is better than none.
        }))
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names
          .filter((name) => name.startsWith('jpl4-') && !name.startsWith('jpl4-core-') && name !== CACHE_VERSION)
          .map((name) => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

// Network-first still means "wait for the network" by default, and a
// connection that's merely slow/lossy (weak signal on a train, one bar in a
// station) rather than cleanly offline can leave a plain fetch() hanging for
// a long time before the browser's own timeout gives up and lets the catch()
// below run. Racing every fetch against a short timeout means a bad-but-not-
// dead connection still falls back to the cached version quickly, instead of
// the app just sitting there loading.
const NETWORK_TIMEOUT_MS = 3000;

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  // Always check with the server (2026-10-11). A plain fetch could be
  // answered from the browser's own HTTP cache (GitHub Pages lets it keep a
  // file ~10 minutes), so a phone could get a new index.html with the old
  // vocab.js. 'no-cache' revalidates every file - usually a tiny "not
  // modified" reply - so the files always match. Navigations can't be
  // re-made with options, so those are fetched by URL.
  const sameOrigin = new URL(event.request.url).origin === self.location.origin;
  const fresh = !sameOrigin ? event.request
    : event.request.mode === 'navigate' ? new Request(event.request.url, { cache: 'no-cache', credentials: 'same-origin' })
    : new Request(event.request, { cache: 'no-cache' });
  const networkFetch = fetch(fresh).then((response) => {
    // Only cache genuinely successful responses. Opaque cross-origin
    // responses (status 0) are also cached best-effort - the Google
    // Font request falls in this category on some browsers - since a
    // stale font is a much smaller problem than a missing one offline.
    if (response && (response.ok || response.type === 'opaque')) {
      const copy = response.clone();
      caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, copy)).catch(() => {});
    }
    return response;
  });
  // If the timeout below wins the race, this fetch is still left running in
  // the background (not cancelled) so a slow-but-eventually-successful
  // response still updates the cache for next time. That means it can go on
  // to reject on its own after the race is already settled - swallow that
  // here so it doesn't show up as an unhandled rejection; the user's already
  // been served from cache by then.
  networkFetch.catch(() => {});

  const timeout = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('network-timeout')), NETWORK_TIMEOUT_MS);
  });

  event.respondWith(
    // ignoreSearch: the page asks for its scripts with ?v=<version> (publish.sh,
    // 10 Nov 2026), the offline copies are kept without it.
    Promise.race([networkFetch, timeout]).catch(() => caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      // No exact match cached - if this was a page navigation (not an
      // image/font/etc.), fall back to the cached app shell rather than
      // showing the browser's own offline error page.
      // Nothing cached: keep waiting for the network rather than failing
      // straight away (2026-10-25, from the Portuguese app - a slow but
      // working connection mid-update showed "vocab.js didn't load").
      if (event.request.mode === 'navigate') return caches.match('./index.html').then((shell) => shell || networkFetch);
      return networkFetch;
    }))
  );
});
