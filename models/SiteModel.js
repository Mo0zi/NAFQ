/**
 * MODEL LAYER — SiteModel
 * Pure site configuration schema, normalization, Schema.org builder, and StorageAdapter.
 * Zero DOM dependencies.
 */
(function (global) {
  'use strict';

  var SITE_STORAGE_KEY = 'nafq_site_data_v10';
  var PRIOR_STORAGE_KEYS = [
    'nafq_site_data_v9',
    'nafq_site_data_v8',
    'nafq_site_data_v7',
    'nafq_site_data_v6',
    'nafq_site_data_v5'
  ];
  var DEFAULT_LOGO_PATH = '../assets/logo.jpg';

  var ASSET_LIBRARY = [
  {
    "label": "Company Logo (Gold Monogram)",
    "path": "../assets/logo.jpg"
  },
  {
    "label": "Section: Hero Leather Jacket",
    "path": "../assets/images/sections/hero.jpg"
  },
  {
    "label": "Section: Craftsmanship Workshop (About)",
    "path": "../assets/images/sections/about.jpg"
  },
  {
    "label": "Section: Leather Grain Close-Up (OEM)",
    "path": "../assets/images/sections/oem.jpg"
  },
  {
    "label": "Leather Jackets \u203a Biker Jackets (Front)",
    "path": "../assets/images/products/01-leather-jackets/biker-jacket/biker-jacket-front.webp"
  },
  {
    "label": "Leather Jackets \u203a Biker Jackets (Back)",
    "path": "../assets/images/products/01-leather-jackets/biker-jacket/biker-jacket-back.webp"
  },
  {
    "label": "Leather Jackets \u203a Biker Jackets (Side)",
    "path": "../assets/images/products/01-leather-jackets/biker-jacket/biker-jacket-side.webp"
  },
  {
    "label": "Leather Jackets \u203a Biker Jackets (Detail)",
    "path": "../assets/images/products/01-leather-jackets/biker-jacket/biker-jacket-detail.webp"
  },
  {
    "label": "Leather Jackets \u203a Bomber Jackets (Front)",
    "path": "../assets/images/products/01-leather-jackets/bomber-jacket/bomber-jacket-front.webp"
  },
  {
    "label": "Leather Jackets \u203a Bomber Jackets (Back)",
    "path": "../assets/images/products/01-leather-jackets/bomber-jacket/bomber-jacket-back.webp"
  },
  {
    "label": "Leather Jackets \u203a Bomber Jackets (Side)",
    "path": "../assets/images/products/01-leather-jackets/bomber-jacket/bomber-jacket-side.webp"
  },
  {
    "label": "Leather Jackets \u203a Bomber Jackets (Detail)",
    "path": "../assets/images/products/01-leather-jackets/bomber-jacket/bomber-jacket-detail.webp"
  },
  {
    "label": "Leather Jackets \u203a Fashion Jackets (Front)",
    "path": "../assets/images/products/01-leather-jackets/fashion-jacket/fashion-jacket-front.webp"
  },
  {
    "label": "Leather Jackets \u203a Fashion Jackets (Back)",
    "path": "../assets/images/products/01-leather-jackets/fashion-jacket/fashion-jacket-back.webp"
  },
  {
    "label": "Leather Jackets \u203a Fashion Jackets (Side)",
    "path": "../assets/images/products/01-leather-jackets/fashion-jacket/fashion-jacket-side.webp"
  },
  {
    "label": "Leather Jackets \u203a Fashion Jackets (Detail)",
    "path": "../assets/images/products/01-leather-jackets/fashion-jacket/fashion-jacket-detail.webp"
  },
  {
    "label": "Leather Bags \u203a Handbags (Front)",
    "path": "../assets/images/products/02-leather-bags/handbag/handbag-front.webp"
  },
  {
    "label": "Leather Bags \u203a Handbags (Back)",
    "path": "../assets/images/products/02-leather-bags/handbag/handbag-back.webp"
  },
  {
    "label": "Leather Bags \u203a Handbags (Side)",
    "path": "../assets/images/products/02-leather-bags/handbag/handbag-side.webp"
  },
  {
    "label": "Leather Bags \u203a Handbags (Detail)",
    "path": "../assets/images/products/02-leather-bags/handbag/handbag-detail.webp"
  },
  {
    "label": "Leather Bags \u203a Tote Bags (Front)",
    "path": "../assets/images/products/02-leather-bags/tote-bag/tote-bag-front.webp"
  },
  {
    "label": "Leather Bags \u203a Tote Bags (Back)",
    "path": "../assets/images/products/02-leather-bags/tote-bag/tote-bag-back.webp"
  },
  {
    "label": "Leather Bags \u203a Tote Bags (Side)",
    "path": "../assets/images/products/02-leather-bags/tote-bag/tote-bag-side.webp"
  },
  {
    "label": "Leather Bags \u203a Tote Bags (Detail)",
    "path": "../assets/images/products/02-leather-bags/tote-bag/tote-bag-detail.webp"
  },
  {
    "label": "Leather Bags \u203a Duffel Bags (Front)",
    "path": "../assets/images/products/02-leather-bags/duffel-bag/duffel-bag-front.webp"
  },
  {
    "label": "Leather Bags \u203a Duffel Bags (Back)",
    "path": "../assets/images/products/02-leather-bags/duffel-bag/duffel-bag-back.webp"
  },
  {
    "label": "Leather Bags \u203a Duffel Bags (Side)",
    "path": "../assets/images/products/02-leather-bags/duffel-bag/duffel-bag-side.webp"
  },
  {
    "label": "Leather Bags \u203a Duffel Bags (Detail)",
    "path": "../assets/images/products/02-leather-bags/duffel-bag/duffel-bag-detail.webp"
  },
  {
    "label": "Leather Wallets \u203a Bifold Wallets (Front)",
    "path": "../assets/images/products/03-leather-wallets/bifold-wallet/bifold-wallet-front.webp"
  },
  {
    "label": "Leather Wallets \u203a Bifold Wallets (Back)",
    "path": "../assets/images/products/03-leather-wallets/bifold-wallet/bifold-wallet-back.webp"
  },
  {
    "label": "Leather Wallets \u203a Bifold Wallets (Side)",
    "path": "../assets/images/products/03-leather-wallets/bifold-wallet/bifold-wallet-side.webp"
  },
  {
    "label": "Leather Wallets \u203a Bifold Wallets (Detail)",
    "path": "../assets/images/products/03-leather-wallets/bifold-wallet/bifold-wallet-detail.webp"
  },
  {
    "label": "Leather Wallets \u203a Trifold Wallets (Front)",
    "path": "../assets/images/products/03-leather-wallets/trifold-wallet/trifold-wallet-front.webp"
  },
  {
    "label": "Leather Wallets \u203a Trifold Wallets (Back)",
    "path": "../assets/images/products/03-leather-wallets/trifold-wallet/trifold-wallet-back.webp"
  },
  {
    "label": "Leather Wallets \u203a Trifold Wallets (Side)",
    "path": "../assets/images/products/03-leather-wallets/trifold-wallet/trifold-wallet-side.webp"
  },
  {
    "label": "Leather Wallets \u203a Trifold Wallets (Detail)",
    "path": "../assets/images/products/03-leather-wallets/trifold-wallet/trifold-wallet-detail.webp"
  },
  {
    "label": "Leather Wallets \u203a Card Holders (Front)",
    "path": "../assets/images/products/03-leather-wallets/card-holder/card-holder-front.webp"
  },
  {
    "label": "Leather Wallets \u203a Card Holders (Back)",
    "path": "../assets/images/products/03-leather-wallets/card-holder/card-holder-back.webp"
  },
  {
    "label": "Leather Wallets \u203a Card Holders (Side)",
    "path": "../assets/images/products/03-leather-wallets/card-holder/card-holder-side.webp"
  },
  {
    "label": "Leather Wallets \u203a Card Holders (Detail)",
    "path": "../assets/images/products/03-leather-wallets/card-holder/card-holder-detail.webp"
  },
  {
    "label": "Leather Belts \u203a Men's Belts (Front)",
    "path": "../assets/images/products/04-leather-belts/mens-belt/mens-belt-front.webp"
  },
  {
    "label": "Leather Belts \u203a Men's Belts (Back)",
    "path": "../assets/images/products/04-leather-belts/mens-belt/mens-belt-back.webp"
  },
  {
    "label": "Leather Belts \u203a Men's Belts (Side)",
    "path": "../assets/images/products/04-leather-belts/mens-belt/mens-belt-side.webp"
  },
  {
    "label": "Leather Belts \u203a Men's Belts (Detail)",
    "path": "../assets/images/products/04-leather-belts/mens-belt/mens-belt-detail.webp"
  },
  {
    "label": "Leather Belts \u203a Women's Belts (Front)",
    "path": "../assets/images/products/04-leather-belts/womens-belt/womens-belt-front.webp"
  },
  {
    "label": "Leather Belts \u203a Women's Belts (Back)",
    "path": "../assets/images/products/04-leather-belts/womens-belt/womens-belt-back.webp"
  },
  {
    "label": "Leather Belts \u203a Women's Belts (Side)",
    "path": "../assets/images/products/04-leather-belts/womens-belt/womens-belt-side.webp"
  },
  {
    "label": "Leather Belts \u203a Women's Belts (Detail)",
    "path": "../assets/images/products/04-leather-belts/womens-belt/womens-belt-detail.webp"
  },
  {
    "label": "Leather Belts \u203a Buckle Belts (Front)",
    "path": "../assets/images/products/04-leather-belts/buckle-belt/buckle-belt-front.webp"
  },
  {
    "label": "Leather Belts \u203a Buckle Belts (Back)",
    "path": "../assets/images/products/04-leather-belts/buckle-belt/buckle-belt-back.webp"
  },
  {
    "label": "Leather Belts \u203a Buckle Belts (Side)",
    "path": "../assets/images/products/04-leather-belts/buckle-belt/buckle-belt-side.webp"
  },
  {
    "label": "Leather Belts \u203a Buckle Belts (Detail)",
    "path": "../assets/images/products/04-leather-belts/buckle-belt/buckle-belt-detail.webp"
  },
  {
    "label": "Leather Gloves \u203a Driving Gloves (Front)",
    "path": "../assets/images/products/05-leather-gloves/driving-gloves/driving-gloves-front.webp"
  },
  {
    "label": "Leather Gloves \u203a Driving Gloves (Back)",
    "path": "../assets/images/products/05-leather-gloves/driving-gloves/driving-gloves-back.webp"
  },
  {
    "label": "Leather Gloves \u203a Driving Gloves (Side)",
    "path": "../assets/images/products/05-leather-gloves/driving-gloves/driving-gloves-side.webp"
  },
  {
    "label": "Leather Gloves \u203a Driving Gloves (Detail)",
    "path": "../assets/images/products/05-leather-gloves/driving-gloves/driving-gloves-detail.webp"
  },
  {
    "label": "Leather Gloves \u203a Motorcycle Gloves (Front)",
    "path": "../assets/images/products/05-leather-gloves/motorcycle-gloves/motorcycle-gloves-front.webp"
  },
  {
    "label": "Leather Gloves \u203a Motorcycle Gloves (Back)",
    "path": "../assets/images/products/05-leather-gloves/motorcycle-gloves/motorcycle-gloves-back.webp"
  },
  {
    "label": "Leather Gloves \u203a Motorcycle Gloves (Side)",
    "path": "../assets/images/products/05-leather-gloves/motorcycle-gloves/motorcycle-gloves-side.webp"
  },
  {
    "label": "Leather Gloves \u203a Motorcycle Gloves (Detail)",
    "path": "../assets/images/products/05-leather-gloves/motorcycle-gloves/motorcycle-gloves-detail.webp"
  },
  {
    "label": "Leather Gloves \u203a Fashion Gloves (Front)",
    "path": "../assets/images/products/05-leather-gloves/fashion-gloves/fashion-gloves-front.webp"
  },
  {
    "label": "Leather Gloves \u203a Fashion Gloves (Back)",
    "path": "../assets/images/products/05-leather-gloves/fashion-gloves/fashion-gloves-back.webp"
  },
  {
    "label": "Leather Gloves \u203a Fashion Gloves (Side)",
    "path": "../assets/images/products/05-leather-gloves/fashion-gloves/fashion-gloves-side.webp"
  },
  {
    "label": "Leather Gloves \u203a Fashion Gloves (Detail)",
    "path": "../assets/images/products/05-leather-gloves/fashion-gloves/fashion-gloves-detail.webp"
  },
  {
    "label": "Leather Vests \u203a Biker Vests (Front)",
    "path": "../assets/images/products/06-leather-vests/biker-vest/biker-vest-front.webp"
  },
  {
    "label": "Leather Vests \u203a Biker Vests (Back)",
    "path": "../assets/images/products/06-leather-vests/biker-vest/biker-vest-back.webp"
  },
  {
    "label": "Leather Vests \u203a Biker Vests (Side)",
    "path": "../assets/images/products/06-leather-vests/biker-vest/biker-vest-side.webp"
  },
  {
    "label": "Leather Vests \u203a Biker Vests (Detail)",
    "path": "../assets/images/products/06-leather-vests/biker-vest/biker-vest-detail.webp"
  },
  {
    "label": "Leather Vests \u203a Fashion Vests (Front)",
    "path": "../assets/images/products/06-leather-vests/fashion-vest/fashion-vest-front.webp"
  },
  {
    "label": "Leather Vests \u203a Fashion Vests (Back)",
    "path": "../assets/images/products/06-leather-vests/fashion-vest/fashion-vest-back.webp"
  },
  {
    "label": "Leather Vests \u203a Fashion Vests (Side)",
    "path": "../assets/images/products/06-leather-vests/fashion-vest/fashion-vest-side.webp"
  },
  {
    "label": "Leather Vests \u203a Fashion Vests (Detail)",
    "path": "../assets/images/products/06-leather-vests/fashion-vest/fashion-vest-detail.webp"
  },
  {
    "label": "Leather Vests \u203a Hunting Vests (Front)",
    "path": "../assets/images/products/06-leather-vests/hunting-vest/hunting-vest-front.webp"
  },
  {
    "label": "Leather Vests \u203a Hunting Vests (Back)",
    "path": "../assets/images/products/06-leather-vests/hunting-vest/hunting-vest-back.webp"
  },
  {
    "label": "Leather Vests \u203a Hunting Vests (Side)",
    "path": "../assets/images/products/06-leather-vests/hunting-vest/hunting-vest-side.webp"
  },
  {
    "label": "Leather Vests \u203a Hunting Vests (Detail)",
    "path": "../assets/images/products/06-leather-vests/hunting-vest/hunting-vest-detail.webp"
  },
  {
    "label": "Leather Trousers \u203a Men's Trousers (Front)",
    "path": "../assets/images/products/07-leather-trousers/mens-trousers/mens-trousers-front.webp"
  },
  {
    "label": "Leather Trousers \u203a Men's Trousers (Back)",
    "path": "../assets/images/products/07-leather-trousers/mens-trousers/mens-trousers-back.webp"
  },
  {
    "label": "Leather Trousers \u203a Men's Trousers (Side)",
    "path": "../assets/images/products/07-leather-trousers/mens-trousers/mens-trousers-side.webp"
  },
  {
    "label": "Leather Trousers \u203a Men's Trousers (Detail)",
    "path": "../assets/images/products/07-leather-trousers/mens-trousers/mens-trousers-detail.webp"
  },
  {
    "label": "Leather Trousers \u203a Women's Trousers (Front)",
    "path": "../assets/images/products/07-leather-trousers/womens-trousers/womens-trousers-front.webp"
  },
  {
    "label": "Leather Trousers \u203a Women's Trousers (Back)",
    "path": "../assets/images/products/07-leather-trousers/womens-trousers/womens-trousers-back.webp"
  },
  {
    "label": "Leather Trousers \u203a Women's Trousers (Side)",
    "path": "../assets/images/products/07-leather-trousers/womens-trousers/womens-trousers-side.webp"
  },
  {
    "label": "Leather Trousers \u203a Women's Trousers (Detail)",
    "path": "../assets/images/products/07-leather-trousers/womens-trousers/womens-trousers-detail.webp"
  },
  {
    "label": "Leather Trousers \u203a Riding Trousers (Front)",
    "path": "../assets/images/products/07-leather-trousers/riding-trousers/riding-trousers-front.webp"
  },
  {
    "label": "Leather Trousers \u203a Riding Trousers (Back)",
    "path": "../assets/images/products/07-leather-trousers/riding-trousers/riding-trousers-back.webp"
  },
  {
    "label": "Leather Trousers \u203a Riding Trousers (Side)",
    "path": "../assets/images/products/07-leather-trousers/riding-trousers/riding-trousers-side.webp"
  },
  {
    "label": "Leather Trousers \u203a Riding Trousers (Detail)",
    "path": "../assets/images/products/07-leather-trousers/riding-trousers/riding-trousers-detail.webp"
  },
  {
    "label": "Leather Skirts & Dresses \u203a Skirts (Front)",
    "path": "../assets/images/products/08-leather-skirts-dresses/skirt/skirt-front.webp"
  },
  {
    "label": "Leather Skirts & Dresses \u203a Skirts (Back)",
    "path": "../assets/images/products/08-leather-skirts-dresses/skirt/skirt-back.webp"
  },
  {
    "label": "Leather Skirts & Dresses \u203a Skirts (Side)",
    "path": "../assets/images/products/08-leather-skirts-dresses/skirt/skirt-side.webp"
  },
  {
    "label": "Leather Skirts & Dresses \u203a Skirts (Detail)",
    "path": "../assets/images/products/08-leather-skirts-dresses/skirt/skirt-detail.webp"
  },
  {
    "label": "Leather Skirts & Dresses \u203a Dresses (Front)",
    "path": "../assets/images/products/08-leather-skirts-dresses/dress/dress-front.webp"
  },
  {
    "label": "Leather Skirts & Dresses \u203a Dresses (Back)",
    "path": "../assets/images/products/08-leather-skirts-dresses/dress/dress-back.webp"
  },
  {
    "label": "Leather Skirts & Dresses \u203a Dresses (Side)",
    "path": "../assets/images/products/08-leather-skirts-dresses/dress/dress-side.webp"
  },
  {
    "label": "Leather Skirts & Dresses \u203a Dresses (Detail)",
    "path": "../assets/images/products/08-leather-skirts-dresses/dress/dress-detail.webp"
  },
  {
    "label": "Leather Skirts & Dresses \u203a Leather Shorts (Front)",
    "path": "../assets/images/products/08-leather-skirts-dresses/shorts/shorts-front.webp"
  },
  {
    "label": "Leather Skirts & Dresses \u203a Leather Shorts (Back)",
    "path": "../assets/images/products/08-leather-skirts-dresses/shorts/shorts-back.webp"
  },
  {
    "label": "Leather Skirts & Dresses \u203a Leather Shorts (Side)",
    "path": "../assets/images/products/08-leather-skirts-dresses/shorts/shorts-side.webp"
  },
  {
    "label": "Leather Skirts & Dresses \u203a Leather Shorts (Detail)",
    "path": "../assets/images/products/08-leather-skirts-dresses/shorts/shorts-detail.webp"
  },
  {
    "label": "Leather Accessories \u203a Keychains (Front)",
    "path": "../assets/images/products/09-leather-accessories/keychain/keychain-front.webp"
  },
  {
    "label": "Leather Accessories \u203a Keychains (Back)",
    "path": "../assets/images/products/09-leather-accessories/keychain/keychain-back.webp"
  },
  {
    "label": "Leather Accessories \u203a Keychains (Side)",
    "path": "../assets/images/products/09-leather-accessories/keychain/keychain-side.webp"
  },
  {
    "label": "Leather Accessories \u203a Keychains (Detail)",
    "path": "../assets/images/products/09-leather-accessories/keychain/keychain-detail.webp"
  },
  {
    "label": "Leather Accessories \u203a Passport Covers (Front)",
    "path": "../assets/images/products/09-leather-accessories/passport-cover/passport-cover-front.webp"
  },
  {
    "label": "Leather Accessories \u203a Passport Covers (Back)",
    "path": "../assets/images/products/09-leather-accessories/passport-cover/passport-cover-back.webp"
  },
  {
    "label": "Leather Accessories \u203a Passport Covers (Side)",
    "path": "../assets/images/products/09-leather-accessories/passport-cover/passport-cover-side.webp"
  },
  {
    "label": "Leather Accessories \u203a Passport Covers (Detail)",
    "path": "../assets/images/products/09-leather-accessories/passport-cover/passport-cover-detail.webp"
  },
  {
    "label": "Leather Accessories \u203a Watch Straps (Front)",
    "path": "../assets/images/products/09-leather-accessories/watch-strap/watch-strap-front.webp"
  },
  {
    "label": "Leather Accessories \u203a Watch Straps (Back)",
    "path": "../assets/images/products/09-leather-accessories/watch-strap/watch-strap-back.webp"
  },
  {
    "label": "Leather Accessories \u203a Watch Straps (Side)",
    "path": "../assets/images/products/09-leather-accessories/watch-strap/watch-strap-side.webp"
  },
  {
    "label": "Leather Accessories \u203a Watch Straps (Detail)",
    "path": "../assets/images/products/09-leather-accessories/watch-strap/watch-strap-detail.webp"
  },
  {
    "label": "Leather Small Goods \u203a Leather Aprons (Front)",
    "path": "../assets/images/products/10-leather-small-goods/apron/apron-front.webp"
  },
  {
    "label": "Leather Small Goods \u203a Leather Aprons (Back)",
    "path": "../assets/images/products/10-leather-small-goods/apron/apron-back.webp"
  },
  {
    "label": "Leather Small Goods \u203a Leather Aprons (Side)",
    "path": "../assets/images/products/10-leather-small-goods/apron/apron-side.webp"
  },
  {
    "label": "Leather Small Goods \u203a Leather Aprons (Detail)",
    "path": "../assets/images/products/10-leather-small-goods/apron/apron-detail.webp"
  },
  {
    "label": "Leather Small Goods \u203a Leather Caps (Front)",
    "path": "../assets/images/products/10-leather-small-goods/cap/cap-front.webp"
  },
  {
    "label": "Leather Small Goods \u203a Leather Caps (Back)",
    "path": "../assets/images/products/10-leather-small-goods/cap/cap-back.webp"
  },
  {
    "label": "Leather Small Goods \u203a Leather Caps (Side)",
    "path": "../assets/images/products/10-leather-small-goods/cap/cap-side.webp"
  },
  {
    "label": "Leather Small Goods \u203a Leather Caps (Detail)",
    "path": "../assets/images/products/10-leather-small-goods/cap/cap-detail.webp"
  },
  {
    "label": "Leather Small Goods \u203a Phone Cases (Front)",
    "path": "../assets/images/products/10-leather-small-goods/phone-case/phone-case-front.webp"
  },
  {
    "label": "Leather Small Goods \u203a Phone Cases (Back)",
    "path": "../assets/images/products/10-leather-small-goods/phone-case/phone-case-back.webp"
  },
  {
    "label": "Leather Small Goods \u203a Phone Cases (Side)",
    "path": "../assets/images/products/10-leather-small-goods/phone-case/phone-case-side.webp"
  },
  {
    "label": "Leather Small Goods \u203a Phone Cases (Detail)",
    "path": "../assets/images/products/10-leather-small-goods/phone-case/phone-case-detail.webp"
  }
];

  var DEFAULT_SITE_DATA = {
    sections: {
      topBar: true,
      languageSwitcher: true,
      hero: true,
      marquee: true,
      collections: true,
      about: true,
      products: true,
      process: true,
      oem: true,
      why: true,
      faq: true,
      quote: true,
      whatsapp: true
    },
    company: {
      name: 'NAFQ Industries',
      tagline: 'Crafting Premium Fashion',
      descriptor: 'Leather Garments Manufacturing',
      location: 'Sialkot, Pakistan',
      defaultLanguage: 'en',
      topBarText:
        'B2B Leather Manufacturing | OEM & Private Label | Worldwide Export from Sialkot, Pakistan',
      logo: DEFAULT_LOGO_PATH
    },
    seo: {
      title:
        'NAFQ Industries | Leather Garments Manufacturer in Sialkot, Pakistan — B2B OEM & Private Label',
      description:
        'NAFQ Industries is a B2B leather garments manufacturer in Sialkot, Pakistan supplying wholesale leather jackets, bags, wallets, belts, gloves, vests, trousers, skirts, dresses, accessories and small leather goods with OEM and private label production worldwide.',
      keywords:
        'leather garments manufacturer Sialkot Pakistan, B2B leather manufacturer, OEM leather biker jackets, wholesale leather bomber jackets, private label leather handbags, bulk leather wallets, wholesale leather belts, leather gloves manufacturer, leather vests trousers skirts dresses supplier, custom small leather goods Pakistan',
      footerHeading: 'B2B Leather Manufacturing Specialties & Export Scope',
      footerSummary:
        'Direct B2B leather garments and leather goods manufacturer on Khadim Ali Rd, Sialkot, Pakistan — OEM, private label branding, custom pattern grading, sampling and worldwide bulk export.',
      footerItems: [
        { id: 'fseo1', text: 'Leather Garments Manufacturer Sialkot', active: true },
        { id: 'fseo2', text: 'OEM & Private Label Leather Jackets', active: true },
        { id: 'fseo3', text: 'Wholesale Leather Bags & Handbags', active: true },
        { id: 'fseo4', text: 'Bulk Leather Wallets & Card Holders', active: true },
        { id: 'fseo5', text: 'Full-Grain Leather Belts Supplier', active: true },
        { id: 'fseo6', text: 'Driving, Moto & Fashion Leather Gloves', active: true },
        { id: 'fseo7', text: 'Custom Tech Packs & Small Leather Goods', active: true },
        { id: 'fseo8', text: 'Export Packing & Worldwide Bulk Shipping', active: true }
      ]
    },
    theme: {
      dark: '#170d07',
      brown: '#3b2113',
      tan: '#b97a3f',
      gold: '#d4a24a',
      cream: '#f3e9da'
    },
    hero: {
      kicker: 'Leather garments manufacturer · Sialkot, Pakistan',
      line1: 'Leather',
      line2: 'Made for',
      line3: 'Your Brand',
      subtitle:
        'B2B manufacturing of leather jackets, bags, wallets, belts, gloves, vests, trousers, apparel and accessories for brands, wholesalers and distributors — OEM and private label from first sample to bulk export order.',
      image: '../assets/images/sections/hero.jpg',
      imageAlt:
        'Model wearing a brown leather jacket crafted by NAFQ Industries, B2B leather garments manufacturer in Sialkot, Pakistan',
      primaryCta: 'Explore Products',
      secondaryCta: 'Request a Quote',
      badges: [
        { id: 'hb1', text: 'Wholesale', active: true },
        { id: 'hb2', text: 'OEM', active: true },
        { id: 'hb3', text: 'Private Label', active: true },
        { id: 'hb4', text: 'Custom Designs', active: true },
        { id: 'hb5', text: 'Bulk Export', active: true }
      ]
    },
    about: {
      kicker: 'About NAFQ Industries',
      heading: 'A manufacturing partner',
      headingAccent: 'for your label',
      body1:
        'NAFQ Industries manufactures leather garments and leather goods in Sialkot, Pakistan for business buyers only — international brands, wholesalers, distributors and importers who need consistent workmanship in bulk quantities.',
      body2:
        'Send us your tech pack, physical sample or reference design. We confirm leather grade, sizing curve, private-label branding and packaging up front, develop a pre-production sample for approval, and execute your bulk order to export standards.',
      image: '../assets/images/sections/about.jpg',
      imageAlt:
        'Master leather craftsman hand-stitching genuine brown leather inside NAFQ Industries manufacturing workshop in Sialkot',
      badge: 'B2B · OEM · Private Label',
      points: [
        { id: 'ap1', text: 'Custom designs & private label', active: true },
        { id: 'ap2', text: 'Pattern making & size grading', active: true },
        { id: 'ap3', text: 'Sample approval before bulk', active: true },
        { id: 'ap4', text: 'Export packing & documentation support', active: true }
      ]
    },
    collectionsHeading: 'Product Collections',
    collectionsIntro:
      'Ten B2B leather manufacturing categories developed in Sialkot, Pakistan for wholesale, OEM and private-label brands. Select any collection to filter subcategories and styles.',
    categories: [
          {
                "id": "cat-jackets",
                "name": "Leather Jackets",
                "desc": "B2B OEM & private-label leather jackets manufactured in Sialkot, Pakistan \u2014 full-grain cowhide, sheepskin and goatskin biker, bomber and fashion outerwear for global apparel brands.",
                "image": "../assets/images/products/01-leather-jackets/biker-jacket/biker-jacket-front.webp",
                "imageAlt": "Wholesale black quilted full-grain leather biker jacket manufactured by NAFQ Industries in Sialkot, Pakistan",
                "active": true,
                "children": [
                      {
                            "id": "sub-biker-jacket",
                            "name": "Biker Jackets",
                            "desc": "Asymmetric zip, quilted shoulder and belted moto leather jackets crafted in heavy full-grain cowhide for private label collections.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-bomber-jacket",
                            "name": "Bomber Jackets",
                            "desc": "Classic ribbed-hem flight and utility leather bomber jackets with custom satin linings and private label neck branding.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-fashion-jacket",
                            "name": "Fashion Jackets",
                            "desc": "Tailored snap-collar cafe racer and urban leather fashion jackets finished in hand-rubbed hides for retail labels.",
                            "active": true,
                            "children": []
                      }
                ]
          },
          {
                "id": "cat-bags",
                "name": "Leather Bags",
                "desc": "Wholesale genuine leather handbags, structured totes and weekend duffel bags crafted with solid brass hardware, custom logo embossing and retail dust-bag packaging.",
                "image": "../assets/images/products/02-leather-bags/handbag/handbag-front.webp",
                "imageAlt": "Wholesale structured brown leather handbag with brass hardware crafted by NAFQ Industries",
                "active": true,
                "children": [
                      {
                            "id": "sub-handbag",
                            "name": "Handbags",
                            "desc": "Structured top-handle and crossbody leather handbags with custom metal plaques, reinforced gussets and cotton twill linings.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-tote-bag",
                            "name": "Tote Bags",
                            "desc": "Full-grain everyday and workwear leather totes designed with heavy stitch anchors and internal laptop or organizer sleeves.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-duffel-bag",
                            "name": "Duffel Bags",
                            "desc": "Heavy-duty leather weekender duffels and cabin travel bags featuring solid brass buckles, padded straps and metal base studs.",
                            "active": true,
                            "children": []
                      }
                ]
          },
          {
                "id": "cat-wallets",
                "name": "Leather Wallets",
                "desc": "Bulk private-label bifold, trifold and slim RFID leather card holder wallets manufactured in top-grain cowhide and goatskin with custom gift box packaging.",
                "image": "../assets/images/products/03-leather-wallets/bifold-wallet/bifold-wallet-front.webp",
                "imageAlt": "Wholesale brown bifold genuine leather wallet crafted by NAFQ Industries Sialkot",
                "active": true,
                "children": [
                      {
                            "id": "sub-bifold-wallet",
                            "name": "Bifold Wallets",
                            "desc": "Classic stitched two-fold leather wallets featuring multi-card dividers, bill compartments and optional RFID blocking lining.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-trifold-wallet",
                            "name": "Trifold Wallets",
                            "desc": "Compact high-capacity three-fold genuine leather wallets with ID window options and durable edge paint finishing.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-card-holder",
                            "name": "Card Holders",
                            "desc": "Minimalist slim front-pocket leather card sleeves and pull-tab cases built for modern EDC and corporate gift orders.",
                            "active": true,
                            "children": []
                      }
                ]
          },
          {
                "id": "cat-belts",
                "name": "Leather Belts",
                "desc": "B2B wholesale men\u2019s, women\u2019s and heavy buckle leather belts cut from full-grain vegetable-tanned hides with custom engraved buckles and retail hangers.",
                "image": "../assets/images/products/04-leather-belts/mens-belt/mens-belt-front.webp",
                "imageAlt": "Wholesale full-grain men leather belt with metal buckle manufactured in Sialkot Pakistan",
                "active": true,
                "children": [
                      {
                            "id": "sub-mens-belt",
                            "name": "Men's Belts",
                            "desc": "Classic dress and casual full-grain leather belts in 30\u201338 mm strap widths with solid zinc or brass pin buckles.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-womens-belt",
                            "name": "Women's Belts",
                            "desc": "Sleek fashion waist and jean leather belts featuring gold-plated, oval and minimalist sculptural buckles.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-buckle-belt",
                            "name": "Buckle Belts",
                            "desc": "Heavy-duty single-bend saddle and utility buckle belts engineered with snap-changeable buckle systems and thick stitching.",
                            "active": true,
                            "children": []
                      }
                ]
          },
          {
                "id": "cat-gloves",
                "name": "Leather Gloves",
                "desc": "OEM and wholesale driving, motorcycle and cold-weather fashion leather gloves crafted in grade-A sheepskin, goatskin and cowhide.",
                "image": "../assets/images/products/05-leather-gloves/driving-gloves/driving-gloves-front.webp",
                "imageAlt": "Wholesale genuine sheepskin leather driving gloves crafted in Sialkot Pakistan",
                "active": true,
                "children": [
                      {
                            "id": "sub-driving-gloves",
                            "name": "Driving Gloves",
                            "desc": "Perforated and unlined hairsheep driving gloves with ergonomic knuckle cutouts and snap wrist straps.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-motorcycle-gloves",
                            "name": "Motorcycle Gloves",
                            "desc": "Reinforced palm and knuckle goatskin moto riding gloves tailored for powersports and touring apparel brands.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-fashion-gloves",
                            "name": "Fashion Gloves",
                            "desc": "Dress and winter leather gloves lined with brushed fleece, wool or cashmere blends and optional touchscreen fingertips.",
                            "active": true,
                            "children": []
                      }
                ]
          },
          {
                "id": "cat-vests",
                "name": "Leather Vests",
                "desc": "Custom OEM biker club vests, tailored fashion vests and multi-pocket hunting utility vests manufactured in Sialkot with heavy hardware.",
                "image": "../assets/images/products/06-leather-vests/biker-vest/biker-vest-front.webp",
                "imageAlt": "Wholesale black leather biker club vest with side laces made in Sialkot Pakistan",
                "active": true,
                "children": [
                      {
                            "id": "sub-biker-vest",
                            "name": "Biker Vests",
                            "desc": "Single-panel back moto club vests with side leather lacing, concealed carry pockets and heavy snap-and-zip closures.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-fashion-vest",
                            "name": "Fashion Vests",
                            "desc": "Sleek button-front and zip tailored leather gilets designed for seasonal menswear and womenswear lines.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-hunting-vest",
                            "name": "Hunting Vests",
                            "desc": "Rugged distressed multi-pocket outdoor utility and field vests built for durability and cargo storage.",
                            "active": true,
                            "children": []
                      }
                ]
          },
          {
                "id": "cat-trousers",
                "name": "Leather Trousers",
                "desc": "Wholesale men\u2019s leather trousers, tailored women\u2019s leather pants and armored moto riding trousers cut to exact brand patterns.",
                "image": "../assets/images/products/07-leather-trousers/mens-trousers/mens-trousers-front.webp",
                "imageAlt": "Wholesale straight-leg black genuine leather trousers manufactured in Sialkot Pakistan",
                "active": true,
                "children": [
                      {
                            "id": "sub-mens-trousers",
                            "name": "Men's Trousers",
                            "desc": "Five-pocket jean-cut and straight-leg genuine cowhide & lambskin trousers with comfortable half-to-full satin lining.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-womens-trousers",
                            "name": "Women's Trousers",
                            "desc": "High-waist straight, slim and relaxed-leg lambskin leather trousers crafted for women\u2019s boutique and fashion labels.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-riding-trousers",
                            "name": "Riding Trousers",
                            "desc": "Knee-pleated motorcycle leather riding pants built with stretch accordion panels and ankle zip gussets.",
                            "active": true,
                            "children": []
                      }
                ]
          },
          {
                "id": "cat-skirts-dresses",
                "name": "Leather Skirts & Dresses",
                "desc": "Private-label women\u2019s genuine leather skirts, tailored leather dresses and leather shorts crafted from supple lambskin in custom palettes.",
                "image": "../assets/images/products/08-leather-skirts-dresses/skirt/skirt-front.webp",
                "imageAlt": "Wholesale women black lambskin leather pencil skirt crafted by NAFQ Industries",
                "active": true,
                "children": [
                      {
                            "id": "sub-skirt",
                            "name": "Skirts",
                            "desc": "Pencil, A-line and wrap genuine lambskin mini and midi skirts lined in smooth breathable satin.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-dress",
                            "name": "Dresses",
                            "desc": "Sleeveless shift, belted shirt and sculpted midi genuine leather dresses built to international retail quality.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-shorts",
                            "name": "Leather Shorts",
                            "desc": "High-rise tailored and belted genuine leather shorts with slash side pockets and clean turned hems.",
                            "active": true,
                            "children": []
                      }
                ]
          },
          {
                "id": "cat-accessories",
                "name": "Leather Accessories",
                "desc": "Bulk genuine leather keychains, passport covers and quick-release watch straps built for retail merchandising and corporate programs.",
                "image": "../assets/images/products/09-leather-accessories/passport-cover/passport-cover-front.webp",
                "imageAlt": "Wholesale brown leather passport cover crafted by NAFQ Industries Sialkot",
                "active": true,
                "children": [
                      {
                            "id": "sub-keychain",
                            "name": "Keychains",
                            "desc": "Stitched fob, loop and braided genuine leather keyrings paired with solid brass or brushed steel clasps.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-passport-cover",
                            "name": "Passport Covers",
                            "desc": "Debossed leather travel passport holders with boarding pass and card slots in retail-ready gift boxes.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-watch-strap",
                            "name": "Watch Straps",
                            "desc": "Quick-release calfskin, rally and vintage stitched leather watch bands in custom 18\u201324 mm lug widths.",
                            "active": true,
                            "children": []
                      }
                ]
          },
          {
                "id": "cat-small-goods",
                "name": "Leather Small Goods",
                "desc": "Specialty OEM small leather goods including workshop & culinary leather aprons, six-panel leather caps and lined leather phone cases.",
                "image": "../assets/images/products/10-leather-small-goods/apron/apron-front.webp",
                "imageAlt": "Wholesale genuine leather workshop and BBQ apron crafted in Sialkot Pakistan",
                "active": true,
                "children": [
                      {
                            "id": "sub-apron",
                            "name": "Leather Aprons",
                            "desc": "Cross-back leather workshop, barista and BBQ grill aprons reinforced with antique brass rivets and utility pockets.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-cap",
                            "name": "Leather Caps",
                            "desc": "Structured six-panel baseball, biker and flat leather caps featuring stitched eyelets and adjustable strap closures.",
                            "active": true,
                            "children": []
                      },
                      {
                            "id": "sub-phone-case",
                            "name": "Phone Cases",
                            "desc": "Slim genuine leather smartphone sleeves and folio cases lined in protective microfibre for retail & tech brands.",
                            "active": true,
                            "children": []
                      }
                ]
          }
    ],
    productsHeading: 'Wholesale Products & Styles',
    productsIntro:
      'Explore our authentic manufacturing styles organized by category and subcategory. Every item is produced to order with your leather specification, logo branding and bulk quantity.',
    homeProductsLimit: 3,
    products: [
          {
                "id": "prod-biker-jacket",
                "name": "Wholesale Quilted Moto Leather Biker Jacket",
                "categoryId": "cat-jackets",
                "subcategoryId": "sub-biker-jacket",
                "subSubcategoryId": "",
                "desc": "Heavyweight black genuine leather biker jacket with diamond-quilted shoulder yokes, asymmetric YKK-grade metal zipper, waist belt and zippered cuffs built for B2B wholesale & private label brands.",
                "moq": "MOQ on request",
                "material": "Full-grain cowhide or drum-dyed sheepskin (1.1\u20131.3 mm)",
                "sizes": "XS\u20135XL or custom buyer size spec",
                "colors": "Jet black, antique brown or custom Pantone dye lots",
                "branding": "Custom neck label, branded snap buttons, zipper pulls & garment bags",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/01-leather-jackets/biker-jacket/biker-jacket-front.webp",
                "images": [
                      "../assets/images/products/01-leather-jackets/biker-jacket/biker-jacket-front.webp",
                      "../assets/images/products/01-leather-jackets/biker-jacket/biker-jacket-back.webp",
                      "../assets/images/products/01-leather-jackets/biker-jacket/biker-jacket-side.webp",
                      "../assets/images/products/01-leather-jackets/biker-jacket/biker-jacket-detail.webp",
                      ""
                ],
                "imageAlt": "Black quilted shoulder leather biker jacket with asymmetric zip and waist belt crafted in Sialkot",
                "active": true
          },
          {
                "id": "prod-bomber-jacket",
                "name": "OEM Chestnut Leather Flight Bomber Jacket",
                "categoryId": "cat-jackets",
                "subcategoryId": "sub-bomber-jacket",
                "subSubcategoryId": "",
                "desc": "Supple aniline chestnut leather bomber jacket tailored with knit rib-collar, cuffs and waistband, dual welt handwarmer pockets and sleeve utility pocket for wholesale apparel lines.",
                "moq": "MOQ on request",
                "material": "Supple aniline sheepskin or soft calfskin",
                "sizes": "Full US / EU / UK grading per tech pack",
                "colors": "Chestnut brown, espresso, black & cognac",
                "branding": "Woven main label, care tags, embossed hangtags & custom lining",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/01-leather-jackets/bomber-jacket/bomber-jacket-front.webp",
                "images": [
                      "../assets/images/products/01-leather-jackets/bomber-jacket/bomber-jacket-front.webp",
                      "../assets/images/products/01-leather-jackets/bomber-jacket/bomber-jacket-back.webp",
                      "../assets/images/products/01-leather-jackets/bomber-jacket/bomber-jacket-side.webp",
                      "../assets/images/products/01-leather-jackets/bomber-jacket/bomber-jacket-detail.webp",
                      ""
                ],
                "imageAlt": "Chestnut brown genuine leather flight bomber jacket with ribbed collar and cuffs for B2B OEM export",
                "active": true
          },
          {
                "id": "prod-fashion-jacket",
                "name": "Private Label Cafe Racer Leather Fashion Jacket",
                "categoryId": "cat-jackets",
                "subcategoryId": "sub-fashion-jacket",
                "subSubcategoryId": "",
                "desc": "Clean minimalist tan-brown cafe racer leather jacket featuring a snap-tab mandarin collar, zippered chest pocket and contoured seam architecture engineered for fashion retail brands.",
                "moq": "MOQ on request",
                "material": "Pull-up cowhide or lambskin nappa",
                "sizes": "Custom slim, regular or relaxed fit size runs",
                "colors": "Cognac tan, matte black, olive & vintage washed tones",
                "branding": "Blind debossed inner patch, branded hardware & dust covers",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/01-leather-jackets/fashion-jacket/fashion-jacket-front.webp",
                "images": [
                      "../assets/images/products/01-leather-jackets/fashion-jacket/fashion-jacket-front.webp",
                      "../assets/images/products/01-leather-jackets/fashion-jacket/fashion-jacket-back.webp",
                      "../assets/images/products/01-leather-jackets/fashion-jacket/fashion-jacket-side.webp",
                      "../assets/images/products/01-leather-jackets/fashion-jacket/fashion-jacket-detail.webp",
                      ""
                ],
                "imageAlt": "Cognac tan cafe racer leather fashion jacket with mandarin snap collar made in Sialkot Pakistan",
                "active": true
          },
          {
                "id": "prod-handbag",
                "name": "Structured Top-Handle Genuine Leather Handbag",
                "categoryId": "cat-bags",
                "subcategoryId": "sub-handbag",
                "subSubcategoryId": "",
                "desc": "Architectural saddle-brown genuine leather handbag with twin rolled top handles, top brass zipper closure, gold-tone front logo plaque and structured base built for private label boutiques.",
                "moq": "MOQ on request",
                "material": "Top-grain pebbled cowhide or smooth calfskin",
                "sizes": "Standard retail dimensions or custom tech-pack sizing",
                "colors": "Saddle tan, jet black, burgundy & seasonal shades",
                "branding": "Engraved metal logo plaque, blind debossing & printed cotton dust bag",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/02-leather-bags/handbag/handbag-front.webp",
                "images": [
                      "../assets/images/products/02-leather-bags/handbag/handbag-front.webp",
                      "../assets/images/products/02-leather-bags/handbag/handbag-back.webp",
                      "../assets/images/products/02-leather-bags/handbag/handbag-side.webp",
                      "../assets/images/products/02-leather-bags/handbag/handbag-detail.webp",
                      ""
                ],
                "imageAlt": "Saddle brown top-handle structured leather handbag with brass plaque for wholesale private label",
                "active": true
          },
          {
                "id": "prod-tote-bag",
                "name": "Full-Grain Wholesale Leather Tote Bag",
                "categoryId": "cat-bags",
                "subcategoryId": "sub-tote-bag",
                "subSubcategoryId": "",
                "desc": "Spacious espresso-brown full-grain leather tote featuring reinforced shoulder straps, brass stud rivets and wide flat bottom engineered for corporate gifting and retail fashion collections.",
                "moq": "MOQ on request",
                "material": "Full-grain vegetable-tanned or milled cowhide",
                "sizes": "Custom width, height, gusset & strap drop",
                "colors": "Espresso, cognac, matte black & caramel",
                "branding": "Custom interior woven tag, debossed exterior patch & swing tags",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/02-leather-bags/tote-bag/tote-bag-front.webp",
                "images": [
                      "../assets/images/products/02-leather-bags/tote-bag/tote-bag-front.webp",
                      "../assets/images/products/02-leather-bags/tote-bag/tote-bag-back.webp",
                      "../assets/images/products/02-leather-bags/tote-bag/tote-bag-side.webp",
                      "../assets/images/products/02-leather-bags/tote-bag/tote-bag-detail.webp",
                      ""
                ],
                "imageAlt": "Full-grain brown leather tote bag with brass stud handles manufactured for B2B wholesale",
                "active": true
          },
          {
                "id": "prod-duffel-bag",
                "name": "B2B Heavyweight Leather Weekender Duffel Bag",
                "categoryId": "cat-bags",
                "subcategoryId": "sub-duffel-bag",
                "subSubcategoryId": "",
                "desc": "Export-grade genuine leather travel duffel bag with wrap-around carry handles, detachable shoulder strap, dual zippered compartments and antique brass hardware for luggage & heritage brands.",
                "moq": "MOQ on request",
                "material": "Pull-up buffalo or heavy full-grain cowhide",
                "sizes": "Cabin carry-on, weekender & custom liter capacity",
                "colors": "Vintage dark brown, black, cognac & distressed tan",
                "branding": "Luggage tag embossing, custom zipper pulls & protective cloth cover",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/02-leather-bags/duffel-bag/duffel-bag-front.webp",
                "images": [
                      "../assets/images/products/02-leather-bags/duffel-bag/duffel-bag-front.webp",
                      "../assets/images/products/02-leather-bags/duffel-bag/duffel-bag-back.webp",
                      "../assets/images/products/02-leather-bags/duffel-bag/duffel-bag-side.webp",
                      "../assets/images/products/02-leather-bags/duffel-bag/duffel-bag-detail.webp",
                      ""
                ],
                "imageAlt": "Dark brown genuine leather weekender duffel travel bag with antique brass buckles from Sialkot",
                "active": true
          },
          {
                "id": "prod-bifold-wallet",
                "name": "Private Label Bifold Genuine Leather Wallet",
                "categoryId": "cat-wallets",
                "subcategoryId": "sub-bifold-wallet",
                "subSubcategoryId": "",
                "desc": "Precision-stitched brown full-grain bifold wallet with dual note dividers, clean turned edges, multiple card slots and optional RFID shield lining for wholesale department & online brands.",
                "moq": "MOQ on request",
                "material": "Top-grain cowhide or aniline goatskin",
                "sizes": "US / EU / UK currency dimensions on request",
                "colors": "Chestnut brown, espresso, black & tan",
                "branding": "Blind debossing, gold/silver foil logo & branded rigid gift box",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/03-leather-wallets/bifold-wallet/bifold-wallet-front.webp",
                "images": [
                      "../assets/images/products/03-leather-wallets/bifold-wallet/bifold-wallet-front.webp",
                      "../assets/images/products/03-leather-wallets/bifold-wallet/bifold-wallet-back.webp",
                      "../assets/images/products/03-leather-wallets/bifold-wallet/bifold-wallet-side.webp",
                      "../assets/images/products/03-leather-wallets/bifold-wallet/bifold-wallet-detail.webp",
                      ""
                ],
                "imageAlt": "Chestnut brown bifold genuine leather wallet with neat perimeter stitching for private label wholesale",
                "active": true
          },
          {
                "id": "prod-trifold-wallet",
                "name": "Wholesale Compact Trifold Leather Wallet",
                "categoryId": "cat-wallets",
                "subcategoryId": "sub-trifold-wallet",
                "subSubcategoryId": "",
                "desc": "Three-panel compact genuine leather wallet crafted for high card capacity without bulk, featuring clean skived folds and heavy nylon thread stitching.",
                "moq": "MOQ on request",
                "material": "Milled cowhide or supple nappa sheepskin",
                "sizes": "Standard pocket trifold or custom buyer dimensions",
                "colors": "Black, dark brown, tan & navy",
                "branding": "Interior foil stamp, embossed exterior & retail box packaging",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/03-leather-wallets/trifold-wallet/trifold-wallet-front.webp",
                "images": [
                      "../assets/images/products/03-leather-wallets/trifold-wallet/trifold-wallet-front.webp",
                      "../assets/images/products/03-leather-wallets/trifold-wallet/trifold-wallet-back.webp",
                      "../assets/images/products/03-leather-wallets/trifold-wallet/trifold-wallet-side.webp",
                      "../assets/images/products/03-leather-wallets/trifold-wallet/trifold-wallet-detail.webp",
                      ""
                ],
                "imageAlt": "Compact black and brown trifold leather wallet crafted for OEM bulk wholesale orders",
                "active": true
          },
          {
                "id": "prod-card-holder",
                "name": "Minimalist Slim Leather Card Holder Sleeve",
                "categoryId": "cat-wallets",
                "subcategoryId": "sub-card-holder",
                "subSubcategoryId": "",
                "desc": "Slim pocket card holder crafted in smooth top-grain hide with tapered thumb-slide slots, center cash sleeve and optional RFID shielding.",
                "moq": "MOQ on request",
                "material": "Smooth calfskin or pebble-grain cowhide",
                "sizes": "Slim front-pocket standard or custom card count",
                "colors": "Cognac, black, dark chocolate & two-tone mixes",
                "branding": "Custom logo debossing, velvet pouch or slide gift box",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/03-leather-wallets/card-holder/card-holder-front.webp",
                "images": [
                      "../assets/images/products/03-leather-wallets/card-holder/card-holder-front.webp",
                      "../assets/images/products/03-leather-wallets/card-holder/card-holder-back.webp",
                      "../assets/images/products/03-leather-wallets/card-holder/card-holder-side.webp",
                      "../assets/images/products/03-leather-wallets/card-holder/card-holder-detail.webp",
                      ""
                ],
                "imageAlt": "Minimalist slim leather card holder sleeve manufactured in Sialkot for B2B wholesale",
                "active": true
          },
          {
                "id": "prod-mens-belt",
                "name": "Wholesale Full-Grain Men's Dress & Casual Belt",
                "categoryId": "cat-belts",
                "subcategoryId": "sub-mens-belt",
                "subSubcategoryId": "",
                "desc": "Single-piece full-grain cowhide men\u2019s belt with bevelled burnished edges, double keeper loop and brushed pin buckle \u2014 supplied in graded waist runs for retail brands.",
                "moq": "MOQ on request",
                "material": "Full-grain vegetable-tanned cowhide (3.5\u20134.0 mm)",
                "sizes": "30\"\u201346\" waist runs or custom metric lengths (cm)",
                "colors": "Espresso brown, black, tan & oxblood",
                "branding": "Laser engraved buckle, inner strap stamp & display hanger",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/04-leather-belts/mens-belt/mens-belt-front.webp",
                "images": [
                      "../assets/images/products/04-leather-belts/mens-belt/mens-belt-front.webp",
                      "../assets/images/products/04-leather-belts/mens-belt/mens-belt-back.webp",
                      "../assets/images/products/04-leather-belts/mens-belt/mens-belt-side.webp",
                      "../assets/images/products/04-leather-belts/mens-belt/mens-belt-detail.webp",
                      ""
                ],
                "imageAlt": "Brown full-grain leather men's belt with brushed metal pin buckle for wholesale export",
                "active": true
          },
          {
                "id": "prod-womens-belt",
                "name": "Private Label Women's Fashion Leather Belt",
                "categoryId": "cat-belts",
                "subcategoryId": "sub-womens-belt",
                "subSubcategoryId": "",
                "desc": "Refined narrow-to-medium calfskin women\u2019s belt with soft stitched keeper and polished gold-finish buckle tailored for fashion apparel collections.",
                "moq": "MOQ on request",
                "material": "Top-grain calfskin or smooth split-backed cowhide",
                "sizes": "XS\u2013XL waist sizing per buyer chart",
                "colors": "Black, camel tan, burgundy & cream",
                "branding": "Engraved metal tip, logo deboss & custom belly band",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/04-leather-belts/womens-belt/womens-belt-front.webp",
                "images": [
                      "../assets/images/products/04-leather-belts/womens-belt/womens-belt-front.webp",
                      "../assets/images/products/04-leather-belts/womens-belt/womens-belt-back.webp",
                      "../assets/images/products/04-leather-belts/womens-belt/womens-belt-side.webp",
                      "../assets/images/products/04-leather-belts/womens-belt/womens-belt-detail.webp",
                      ""
                ],
                "imageAlt": "Women's fashion leather belt with gold buckle manufactured for B2B apparel brands",
                "active": true
          },
          {
                "id": "prod-buckle-belt",
                "name": "Heavy-Duty Bridle & Utility Buckle Leather Belt",
                "categoryId": "cat-belts",
                "subcategoryId": "sub-buckle-belt",
                "subSubcategoryId": "",
                "desc": "Extra-thick bridle leather utility belt fitted with heavy solid-brass frame buckle and Chicago screw posts allowing interchangeable custom buckles.",
                "moq": "MOQ on request",
                "material": "Heavy harness / bridle saddle leather (4.0\u20134.5 mm)",
                "sizes": "Full workwear and standard waist curves",
                "colors": "Havana brown, black & natural oil-tanned",
                "branding": "Custom cast buckle tooling, embossed logo & boxed packs",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/04-leather-belts/buckle-belt/buckle-belt-front.webp",
                "images": [
                      "../assets/images/products/04-leather-belts/buckle-belt/buckle-belt-front.webp",
                      "../assets/images/products/04-leather-belts/buckle-belt/buckle-belt-back.webp",
                      "../assets/images/products/04-leather-belts/buckle-belt/buckle-belt-side.webp",
                      "../assets/images/products/04-leather-belts/buckle-belt/buckle-belt-detail.webp",
                      ""
                ],
                "imageAlt": "Heavy-duty genuine bridle leather buckle belt crafted in Sialkot for wholesale orders",
                "active": true
          },
          {
                "id": "prod-driving-gloves",
                "name": "OEM Hairsheep Leather Driving Gloves",
                "categoryId": "cat-gloves",
                "subcategoryId": "sub-driving-gloves",
                "subSubcategoryId": "",
                "desc": "Classic unlined genuine sheepskin driving gloves featuring ventilated finger perforations, open knuckle flex cutout and branded brass snap strap at the wrist.",
                "moq": "MOQ on request",
                "material": "Grade-A drum-dyed hairsheep or supple goatskin",
                "sizes": "S\u2013XXL or numeric EU glove sizes (7.5\u201311)",
                "colors": "Tan, cognac, jet black & oxblood",
                "branding": "Embossed snap cap, woven wrist label & retail header card",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/05-leather-gloves/driving-gloves/driving-gloves-front.webp",
                "images": [
                      "../assets/images/products/05-leather-gloves/driving-gloves/driving-gloves-front.webp",
                      "../assets/images/products/05-leather-gloves/driving-gloves/driving-gloves-back.webp",
                      "../assets/images/products/05-leather-gloves/driving-gloves/driving-gloves-side.webp",
                      "../assets/images/products/05-leather-gloves/driving-gloves/driving-gloves-detail.webp",
                      ""
                ],
                "imageAlt": "Brown perforated hairsheep leather driving gloves with wrist snap manufactured in Sialkot",
                "active": true
          },
          {
                "id": "prod-motorcycle-gloves",
                "name": "B2B Reinforced Leather Motorcycle Riding Gloves",
                "categoryId": "cat-gloves",
                "subcategoryId": "sub-motorcycle-gloves",
                "subSubcategoryId": "",
                "desc": "Abrasion-resistant goatskin and cowhide motorcycle gloves built with padded palm sliders, articulated knuckle protection, accordion flex panels and Velcro cuff closure.",
                "moq": "MOQ on request",
                "material": "Full-grain goatskin / reinforced aniline cowhide",
                "sizes": "XS\u20133XL multi-size wholesale pack ratios",
                "colors": "Matte black, vintage brown & two-tone combinations",
                "branding": "Molded TPR/embossed cuff logo, woven tag & polybag packaging",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/05-leather-gloves/motorcycle-gloves/motorcycle-gloves-front.webp",
                "images": [
                      "../assets/images/products/05-leather-gloves/motorcycle-gloves/motorcycle-gloves-front.webp",
                      "../assets/images/products/05-leather-gloves/motorcycle-gloves/motorcycle-gloves-back.webp",
                      "../assets/images/products/05-leather-gloves/motorcycle-gloves/motorcycle-gloves-side.webp",
                      "../assets/images/products/05-leather-gloves/motorcycle-gloves/motorcycle-gloves-detail.webp",
                      ""
                ],
                "imageAlt": "Black reinforced leather motorcycle riding gloves with knuckle armor for wholesale OEM",
                "active": true
          },
          {
                "id": "prod-fashion-gloves",
                "name": "Winter Lined Genuine Leather Dress Gloves",
                "categoryId": "cat-gloves",
                "subcategoryId": "sub-fashion-gloves",
                "subSubcategoryId": "",
                "desc": "Refined three-point stitched leather dress gloves with warm interior lining and elasticized wrist gather, finished for winter retail and boutique labels.",
                "moq": "MOQ on request",
                "material": "Soft lambskin / hairsheep with wool or micro-fleece lining",
                "sizes": "Men's & Women's tailored S\u2013XXL runs",
                "colors": "Dark chocolate, black, navy & cognac",
                "branding": "Inside woven care/brand label, hangtags & boxed presentation",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/05-leather-gloves/fashion-gloves/fashion-gloves-front.webp",
                "images": [
                      "../assets/images/products/05-leather-gloves/fashion-gloves/fashion-gloves-front.webp",
                      "../assets/images/products/05-leather-gloves/fashion-gloves/fashion-gloves-back.webp",
                      "../assets/images/products/05-leather-gloves/fashion-gloves/fashion-gloves-side.webp",
                      "../assets/images/products/05-leather-gloves/fashion-gloves/fashion-gloves-detail.webp",
                      ""
                ],
                "imageAlt": "Dark brown winter dress leather gloves with stitched points for private label wholesale",
                "active": true
          },
          {
                "id": "prod-biker-vest",
                "name": "Wholesale Club-Style Leather Biker Vest",
                "categoryId": "cat-vests",
                "subcategoryId": "sub-biker-vest",
                "subSubcategoryId": "",
                "desc": "Full-grain black cowhide biker vest engineered with a seamless one-piece back panel for club embroidery/patches, dual chest flap pockets, five-snap front and adjustable side laces.",
                "moq": "MOQ on request",
                "material": "Heavy milled cowhide (1.1\u20131.3 mm) or buffalo leather",
                "sizes": "S\u20136XL club size range or buyer chest spec",
                "colors": "Jet black & distressed matte black",
                "branding": "Engraved snap hardware, inner concealed-pocket label & polybag",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/06-leather-vests/biker-vest/biker-vest-front.webp",
                "images": [
                      "../assets/images/products/06-leather-vests/biker-vest/biker-vest-front.webp",
                      "../assets/images/products/06-leather-vests/biker-vest/biker-vest-back.webp",
                      "../assets/images/products/06-leather-vests/biker-vest/biker-vest-side.webp",
                      "../assets/images/products/06-leather-vests/biker-vest/biker-vest-detail.webp",
                      ""
                ],
                "imageAlt": "Black full-grain leather biker vest with chest snap pockets and side laces for B2B wholesale",
                "active": true
          },
          {
                "id": "prod-fashion-vest",
                "name": "Tailored Private Label Leather Fashion Vest",
                "categoryId": "cat-vests",
                "subcategoryId": "sub-fashion-vest",
                "subSubcategoryId": "",
                "desc": "Clean V-neck tailored lambskin fashion vest featuring horn-look buttons, welt pockets and smooth satin back lining for smart-casual apparel collections.",
                "moq": "MOQ on request",
                "material": "Smooth aniline sheepskin or soft calfskin",
                "sizes": "XS\u20133XL standard apparel grading",
                "colors": "Black, espresso, cognac & charcoal",
                "branding": "Woven collar label, custom lining print & swing tags",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/06-leather-vests/fashion-vest/fashion-vest-front.webp",
                "images": [
                      "../assets/images/products/06-leather-vests/fashion-vest/fashion-vest-front.webp",
                      "../assets/images/products/06-leather-vests/fashion-vest/fashion-vest-back.webp",
                      "../assets/images/products/06-leather-vests/fashion-vest/fashion-vest-side.webp",
                      "../assets/images/products/06-leather-vests/fashion-vest/fashion-vest-detail.webp",
                      ""
                ],
                "imageAlt": "Tailored leather fashion vest crafted for B2B apparel brands in Sialkot",
                "active": true
          },
          {
                "id": "prod-hunting-vest",
                "name": "Multi-Pocket Leather Outdoor & Hunting Vest",
                "categoryId": "cat-vests",
                "subcategoryId": "sub-hunting-vest",
                "subSubcategoryId": "",
                "desc": "Distressed brown genuine leather utility field vest equipped with bellows cargo pockets, heavy brass zip front and reinforced shoulder yokes for outdoor & heritage brands.",
                "moq": "MOQ on request",
                "material": "Oil-tanned distressed cowhide or waxed suede",
                "sizes": "M\u20134XL outdoor relaxed fit",
                "colors": "Distressed brown, tan & olive suede finishes",
                "branding": "Debossed chest leather badge & heavy-duty brass hardware",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/06-leather-vests/hunting-vest/hunting-vest-front.webp",
                "images": [
                      "../assets/images/products/06-leather-vests/hunting-vest/hunting-vest-front.webp",
                      "../assets/images/products/06-leather-vests/hunting-vest/hunting-vest-back.webp",
                      "../assets/images/products/06-leather-vests/hunting-vest/hunting-vest-side.webp",
                      "../assets/images/products/06-leather-vests/hunting-vest/hunting-vest-detail.webp",
                      ""
                ],
                "imageAlt": "Distressed brown multi-pocket leather hunting utility vest manufactured for wholesale export",
                "active": true
          },
          {
                "id": "prod-mens-trousers",
                "name": "Wholesale Five-Pocket Men's Leather Trousers",
                "categoryId": "cat-trousers",
                "subcategoryId": "sub-mens-trousers",
                "subSubcategoryId": "",
                "desc": "Classic straight-leg black cowhide five-pocket leather trousers tailored with riveted front pockets, reinforced knee panels and smooth polyester-satin knee lining.",
                "moq": "MOQ on request",
                "material": "Full-grain cowhide or soft nappa lambskin (0.9\u20131.1 mm)",
                "sizes": "28\"\u201344\" waist with 30\"/32\"/34\" or unhemmed inseam",
                "colors": "Jet black, espresso brown & antique cognac",
                "branding": "Waistband leather patch, branded rivets & inner woven label",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/07-leather-trousers/mens-trousers/mens-trousers-front.webp",
                "images": [
                      "../assets/images/products/07-leather-trousers/mens-trousers/mens-trousers-front.webp",
                      "../assets/images/products/07-leather-trousers/mens-trousers/mens-trousers-back.webp",
                      "../assets/images/products/07-leather-trousers/mens-trousers/mens-trousers-side.webp",
                      "../assets/images/products/07-leather-trousers/mens-trousers/mens-trousers-detail.webp",
                      ""
                ],
                "imageAlt": "Black genuine cowhide five-pocket men's leather trousers for OEM wholesale",
                "active": true
          },
          {
                "id": "prod-womens-trousers",
                "name": "Private Label High-Waist Women's Leather Pants",
                "categoryId": "cat-trousers",
                "subcategoryId": "sub-womens-trousers",
                "subSubcategoryId": "",
                "desc": "Butter-soft lambskin tailored women\u2019s leather trousers featuring contoured high waistband, clean invisible seams and breathable stretch-satin lining.",
                "moq": "MOQ on request",
                "material": "Grade-A soft lambskin / stretch-backed lamb leather",
                "sizes": "EU 32\u201346 / US 0\u201316 or custom brand curve",
                "colors": "Black, chocolate, cream, burgundy & camel",
                "branding": "Custom button hardware, woven size/brand tags & garment bag",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/07-leather-trousers/womens-trousers/womens-trousers-front.webp",
                "images": [
                      "../assets/images/products/07-leather-trousers/womens-trousers/womens-trousers-front.webp",
                      "../assets/images/products/07-leather-trousers/womens-trousers/womens-trousers-back.webp",
                      "../assets/images/products/07-leather-trousers/womens-trousers/womens-trousers-side.webp",
                      "../assets/images/products/07-leather-trousers/womens-trousers/womens-trousers-detail.webp",
                      ""
                ],
                "imageAlt": "High-waist black lambskin women's leather trousers made in Sialkot for private label",
                "active": true
          },
          {
                "id": "prod-riding-trousers",
                "name": "OEM Articulated Moto Leather Riding Trousers",
                "categoryId": "cat-trousers",
                "subcategoryId": "sub-riding-trousers",
                "subSubcategoryId": "",
                "desc": "Heavy-duty cowhide motorcycle trousers engineered with accordion stretch knee & lower-back panels, armor pocket sleeves, jacket-connection zip and zippered ankle gussets.",
                "moq": "MOQ on request",
                "material": "Top-grain cowhide (1.1\u20131.3 mm) with Kevlar/stretch panels",
                "sizes": "28\"\u201344\" waist or S\u20134XL riding sizing",
                "colors": "Matte black & distressed vintage black",
                "branding": "Reflective piping, custom leather patches & YKK-grade zips",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/07-leather-trousers/riding-trousers/riding-trousers-front.webp",
                "images": [
                      "../assets/images/products/07-leather-trousers/riding-trousers/riding-trousers-front.webp",
                      "../assets/images/products/07-leather-trousers/riding-trousers/riding-trousers-back.webp",
                      "../assets/images/products/07-leather-trousers/riding-trousers/riding-trousers-side.webp",
                      "../assets/images/products/07-leather-trousers/riding-trousers/riding-trousers-detail.webp",
                      ""
                ],
                "imageAlt": "Black articulated leather motorcycle riding trousers with knee flex panels for B2B OEM",
                "active": true
          },
          {
                "id": "prod-skirt",
                "name": "Private Label High-Waist Lambskin Leather Skirt",
                "categoryId": "cat-skirts-dresses",
                "subcategoryId": "sub-skirt",
                "subSubcategoryId": "",
                "desc": "Tailored black lambskin pencil/A-line leather skirt crafted with clean darted shaping, concealed back zipper and full satin lining for women\u2019s apparel collections.",
                "moq": "MOQ on request",
                "material": "Butter-soft aniline lambskin (0.7\u20130.8 mm)",
                "sizes": "XS\u2013XXL / EU 32\u201346 per buyer measurement table",
                "colors": "Black, espresso, burgundy, tan & forest green",
                "branding": "Woven brand neck/waist label, care tags & hanger loop",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/08-leather-skirts-dresses/skirt/skirt-front.webp",
                "images": [
                      "../assets/images/products/08-leather-skirts-dresses/skirt/skirt-front.webp",
                      "../assets/images/products/08-leather-skirts-dresses/skirt/skirt-back.webp",
                      "../assets/images/products/08-leather-skirts-dresses/skirt/skirt-side.webp",
                      "../assets/images/products/08-leather-skirts-dresses/skirt/skirt-detail.webp",
                      ""
                ],
                "imageAlt": "Black high-waist lambskin genuine leather skirt manufactured in Sialkot for wholesale brands",
                "active": true
          },
          {
                "id": "prod-dress",
                "name": "OEM Tailored Genuine Lambskin Leather Dress",
                "categoryId": "cat-skirts-dresses",
                "subcategoryId": "sub-dress",
                "subSubcategoryId": "",
                "desc": "Structured sleeveless and contoured panel leather dress cut from matching lambskin hides for consistent grain, with concealed back zip and soft interior lining.",
                "moq": "MOQ on request",
                "material": "Matched-panel soft lambskin / goatskin suede",
                "sizes": "Custom US / EU / UK womenswear size curves",
                "colors": "Jet black, caramel, olive & oxblood",
                "branding": "Custom satin woven labels, swing tags & breathable suit cover",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/08-leather-skirts-dresses/dress/dress-front.webp",
                "images": [
                      "../assets/images/products/08-leather-skirts-dresses/dress/dress-front.webp",
                      "../assets/images/products/08-leather-skirts-dresses/dress/dress-back.webp",
                      "../assets/images/products/08-leather-skirts-dresses/dress/dress-side.webp",
                      "../assets/images/products/08-leather-skirts-dresses/dress/dress-detail.webp",
                      ""
                ],
                "imageAlt": "Tailored black genuine lambskin leather dress for private label fashion retail",
                "active": true
          },
          {
                "id": "prod-shorts",
                "name": "Wholesale High-Rise Tailored Leather Shorts",
                "categoryId": "cat-skirts-dresses",
                "subcategoryId": "sub-shorts",
                "subSubcategoryId": "",
                "desc": "High-waisted pleated and slash-pocket lambskin leather shorts featuring horn/covered button waist closure and smooth satin lining for spring/autumn collections.",
                "moq": "MOQ on request",
                "material": "Lightweight nappa lambskin (0.7\u20130.8 mm)",
                "sizes": "XS\u2013XL or tailored buyer pattern",
                "colors": "Black, cognac brown, cream & mocha",
                "branding": "Embroidered/woven interior label & branded polybag",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/08-leather-skirts-dresses/shorts/shorts-front.webp",
                "images": [
                      "../assets/images/products/08-leather-skirts-dresses/shorts/shorts-front.webp",
                      "../assets/images/products/08-leather-skirts-dresses/shorts/shorts-back.webp",
                      "../assets/images/products/08-leather-skirts-dresses/shorts/shorts-side.webp",
                      "../assets/images/products/08-leather-skirts-dresses/shorts/shorts-detail.webp",
                      ""
                ],
                "imageAlt": "High-rise black genuine lambskin leather shorts crafted for B2B wholesale collections",
                "active": true
          },
          {
                "id": "prod-keychain",
                "name": "B2B Stitched Leather Loop & Fob Keychain",
                "categoryId": "cat-accessories",
                "subcategoryId": "sub-keychain",
                "subSubcategoryId": "",
                "desc": "Hand-finished leather key fob crafted from thick full-grain leather scraps/straps with sturdy rivet fastener and heavy antique brass split key ring.",
                "moq": "MOQ on request",
                "material": "Full-grain vegetable-tanned cowhide",
                "sizes": "Standard fob & belt-loop lengths on request",
                "colors": "Tan, espresso, black & custom Pantone dyes",
                "branding": "Blind deboss, foil stamp logo & engraved metal ring tag",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/09-leather-accessories/keychain/keychain-front.webp",
                "images": [
                      "../assets/images/products/09-leather-accessories/keychain/keychain-front.webp",
                      "../assets/images/products/09-leather-accessories/keychain/keychain-back.webp",
                      "../assets/images/products/09-leather-accessories/keychain/keychain-side.webp",
                      "../assets/images/products/09-leather-accessories/keychain/keychain-detail.webp",
                      ""
                ],
                "imageAlt": "Brown genuine leather stitched loop keychain with brass ring for bulk corporate wholesale",
                "active": true
          },
          {
                "id": "prod-passport-cover",
                "name": "Private Label Leather Travel Passport Cover",
                "categoryId": "cat-accessories",
                "subcategoryId": "sub-passport-cover",
                "subSubcategoryId": "",
                "desc": "Slim top-grain leather passport wallet designed with dedicated passport sleeve, ticket pocket and two card slots \u2014 ideal for travel retail & promotional gifting.",
                "moq": "MOQ on request",
                "material": "Top-grain cowhide / pebble-grain calfskin",
                "sizes": "Standard international passport dimensions",
                "colors": "Cognac, saddle brown, black & navy",
                "branding": "Gold/silver foil coat-of-arms or brand logo & box packaging",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/09-leather-accessories/passport-cover/passport-cover-front.webp",
                "images": [
                      "../assets/images/products/09-leather-accessories/passport-cover/passport-cover-front.webp",
                      "../assets/images/products/09-leather-accessories/passport-cover/passport-cover-back.webp",
                      "../assets/images/products/09-leather-accessories/passport-cover/passport-cover-side.webp",
                      "../assets/images/products/09-leather-accessories/passport-cover/passport-cover-detail.webp",
                      ""
                ],
                "imageAlt": "Cognac brown genuine leather passport travel cover manufactured for private label wholesale",
                "active": true
          },
          {
                "id": "prod-watch-strap",
                "name": "OEM Calfskin & Vintage Leather Watch Strap",
                "categoryId": "cat-accessories",
                "subcategoryId": "sub-watch-strap",
                "subSubcategoryId": "",
                "desc": "Multi-layer padded leather watch strap lined with soft hypoallergenic calfskin, quick-release spring pins and brushed stainless steel tang buckle.",
                "moq": "MOQ on request",
                "material": "Full-grain calfskin / distressed pull-up leather",
                "sizes": "18 mm, 20 mm, 22 mm, 24 mm lug widths",
                "colors": "Tan, dark brown, black & slate gray",
                "branding": "Backside heat-stamped logo, buckle engraving & blister pack",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/09-leather-accessories/watch-strap/watch-strap-front.webp",
                "images": [
                      "../assets/images/products/09-leather-accessories/watch-strap/watch-strap-front.webp",
                      "../assets/images/products/09-leather-accessories/watch-strap/watch-strap-back.webp",
                      "../assets/images/products/09-leather-accessories/watch-strap/watch-strap-side.webp",
                      "../assets/images/products/09-leather-accessories/watch-strap/watch-strap-detail.webp",
                      ""
                ],
                "imageAlt": "Genuine brown leather watch strap with stainless steel buckle made in Sialkot Pakistan",
                "active": true
          },
          {
                "id": "prod-apron",
                "name": "Heavy-Duty Cross-Back Genuine Leather Apron",
                "categoryId": "cat-small-goods",
                "subcategoryId": "sub-apron",
                "subSubcategoryId": "",
                "desc": "Heat-resistant full-grain/split cowhide craftsman & BBQ apron fitted with adjustable cross-back weight-distributing straps, chest tool pocket and antique brass hardware.",
                "moq": "MOQ on request",
                "material": "Oil-tanned cowhide or heavy split suede (1.4\u20131.8 mm)",
                "sizes": "Standard adjustable adult / chef sizing",
                "colors": "Cognac brown, charcoal, espresso & saddle tan",
                "branding": "Large embossed leather chest patch & cloth drawstring bag",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/10-leather-small-goods/apron/apron-front.webp",
                "images": [
                      "../assets/images/products/10-leather-small-goods/apron/apron-front.webp",
                      "../assets/images/products/10-leather-small-goods/apron/apron-back.webp",
                      "../assets/images/products/10-leather-small-goods/apron/apron-side.webp",
                      "../assets/images/products/10-leather-small-goods/apron/apron-detail.webp",
                      ""
                ],
                "imageAlt": "Cognac brown heavy-duty leather craftsman and BBQ apron with brass hardware for wholesale",
                "active": true
          },
          {
                "id": "prod-cap",
                "name": "Wholesale Six-Panel Genuine Leather Cap",
                "categoryId": "cat-small-goods",
                "subcategoryId": "sub-cap",
                "subSubcategoryId": "",
                "desc": "Structured six-panel baseball cap crafted in smooth lambskin/cowhide with reinforced pre-curved brim, cotton twill sweatband and adjustable leather buckle back strap.",
                "moq": "MOQ on request",
                "material": "Supple sheepskin or lightweight nappa cowhide",
                "sizes": "One-size adjustable or S/M & L/XL fitted runs",
                "colors": "Jet black, dark brown, tan & burgundy",
                "branding": "3D embroidery, debossed front patch & custom interior tape",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/10-leather-small-goods/cap/cap-front.webp",
                "images": [
                      "../assets/images/products/10-leather-small-goods/cap/cap-front.webp",
                      "../assets/images/products/10-leather-small-goods/cap/cap-back.webp",
                      "../assets/images/products/10-leather-small-goods/cap/cap-side.webp",
                      "../assets/images/products/10-leather-small-goods/cap/cap-detail.webp",
                      ""
                ],
                "imageAlt": "Black six-panel genuine leather baseball cap with adjustable strap crafted in Sialkot",
                "active": true
          },
          {
                "id": "prod-phone-case",
                "name": "OEM Genuine Leather Smartphone Case & Sleeve",
                "categoryId": "cat-small-goods",
                "subcategoryId": "sub-phone-case",
                "subSubcategoryId": "",
                "desc": "Precision-molded and hand-wrapped pebble leather smartphone protective case featuring raised bezel lip, microfibre interior lining and tactile metal button covers.",
                "moq": "MOQ on request",
                "material": "Full-grain pebble cowhide with polycarbonate core",
                "sizes": "Custom device dimensions per buyer model list",
                "colors": "Espresso, tan, jet black & emerald green",
                "branding": "Blind debossed back logo & retail window gift box",
                "leadTime": "Confirmed upon brief & order quantity",
                "image": "../assets/images/products/10-leather-small-goods/phone-case/phone-case-front.webp",
                "images": [
                      "../assets/images/products/10-leather-small-goods/phone-case/phone-case-front.webp",
                      "../assets/images/products/10-leather-small-goods/phone-case/phone-case-back.webp",
                      "../assets/images/products/10-leather-small-goods/phone-case/phone-case-side.webp",
                      "../assets/images/products/10-leather-small-goods/phone-case/phone-case-detail.webp",
                      ""
                ],
                "imageAlt": "Slim genuine pebble leather smartphone case crafted for B2B private label wholesale",
                "active": true
          }
    ],
    processHeading: 'From Brief to Bulk Shipment',
    processSteps: [
      {
        id: 's1',
        title: 'Brief & Design',
        desc: 'Share your tech pack, sample or reference product. We review materials, sizes, branding and target price with you.',
        active: true
      },
      {
        id: 's2',
        title: 'Leather Selection',
        desc: 'Choose the leather type, thickness, finish and colours that fit your market and price point.',
        active: true
      },
      {
        id: 's3',
        title: 'Pattern & Sample',
        desc: 'Patterns are drafted and graded, then a physical sample is made for your approval before bulk production.',
        active: true
      },
      {
        id: 's4',
        title: 'Cutting & Stitching',
        desc: 'Panels are cut, assembled and stitched with the hardware, zips and linings agreed in your specification.',
        active: true
      },
      {
        id: 's5',
        title: 'Branding & Packing',
        desc: 'Logo embossing, woven labels, hangtags and branded packaging, then export packing for shipment.',
        active: true
      },
      {
        id: 's6',
        title: 'Quality Check & Export',
        desc: 'Finished goods are checked against the approved sample before dispatch to your warehouse or forwarder.',
        active: true
      }
    ],
    oem: {
      kicker: 'OEM & Private Label',
      heading: 'Your design. Your logo. Our factory floor.',
      body: 'We manufacture under your brand name only. From logo embossing and woven labels to hangtags, care labels and retail-ready packaging, your bulk order arrives ready for your shelves or your customers.',
      image: '../assets/images/sections/oem.jpg',
      imageAlt:
        'Close up of premium brown leather grain used in OEM private label leather manufacturing',
      points: [
        { id: 'op1', text: 'Logo embossing & debossing', active: true },
        { id: 'op2', text: 'Woven labels, hangtags & care labels', active: true },
        { id: 'op3', text: 'Custom zips, buckles & hardware', active: true },
        { id: 'op4', text: 'Branded boxes, dust bags & packaging', active: true },
        { id: 'op5', text: 'Your size curve and colour range', active: true },
        { id: 'op6', text: 'Sample approval before every bulk run', active: true }
      ],
      capabilities: [
        { id: 'cap1', label: 'Leather Grades', value: 'Cowhide, sheepskin, goatskin & suede finishes', active: true },
        { id: 'cap2', label: 'Hardware & Trims', value: 'YKK / metal zips, brass snaps, custom pulls & linings', active: true },
        { id: 'cap3', label: 'Export Incoterms', value: 'FOB, CIF, CFR & courier sample dispatch worldwide', active: true },
        { id: 'cap4', label: 'Payment Terms', value: 'T/T bank wire & L/C options on bulk contracts', active: true },
        { id: 'cap5', label: 'Sampling & Bulk', value: 'Physical sample sign-off before every bulk run', active: true },
        { id: 'cap6', label: 'Export Packing', value: 'Woven labels, hangtags, dust bags & export cartons', active: true }
      ]
    },
    whyHeading: 'Why Business Buyers Work With Us',
    why: [
      {
        id: 'w1',
        title: 'B2B Only',
        desc: 'We manufacture for brands, wholesalers and distributors — no retail, so your designs and prices stay yours.',
        active: true
      },
      {
        id: 'w2',
        title: 'Sample First',
        desc: 'You approve a physical sample before bulk production starts, so there are no surprises in the shipment.',
        active: true
      },
      {
        id: 'w3',
        title: 'Full Private Label',
        desc: 'Leather, branding, labels and packaging all to your specification in one bulk order.',
        active: true
      },
      {
        id: 'w4',
        title: 'Clear Quoting',
        desc: 'Quotes are based on your quantity, leather and branding — send the details and get a proper bulk price.',
        active: true
      }
    ],
    faqs: [
      {
        id: 'f1',
        q: 'Are you a B2B leather manufacturer or a retail store?',
        a: 'We are B2B only. NAFQ Industries manufactures leather garments and goods in bulk for brands, wholesalers, distributors and importers. We do not sell single retail pieces.',
        active: true
      },
      {
        id: 'f2',
        q: 'What is your minimum order quantity (MOQ)?',
        a: 'MOQ depends on the product, leather and branding. Send your product and target quantity through the quote form and we will confirm the MOQ and bulk price for that style.',
        active: true
      },
      {
        id: 'f3',
        q: 'Do you offer OEM and private label manufacturing?',
        a: 'Yes. We make your designs under your brand with logo embossing, woven labels, hangtags, custom hardware and branded packaging.',
        active: true
      },
      {
        id: 'f4',
        q: 'Can I get a sample before placing a bulk order?',
        a: 'Yes. We develop the pattern and make a physical sample for your approval before bulk production begins.',
        active: true
      },
      {
        id: 'f5',
        q: 'What leather products do you manufacture?',
        a: 'We manufacture leather jackets, bags, wallets, belts, gloves, vests, trousers, skirts & dresses, accessories and small leather goods — all tailored to buyer specification.',
        active: true
      },
      {
        id: 'f6',
        q: 'How do I request a wholesale quote?',
        a: 'Use the quote form on this page with your product, quantity, country and any tech pack details.',
        active: true
      }
    ],
    quoteHeading: 'Request a Bulk Quote',
    quoteIntro:
      'Tell us the product, quantity and destination country. If you have a tech pack or reference sample, mention it in your message and we will ask for the files by email.',
    contact: {
      phone: '',
      whatsapp: '+92 306 9381089',
      email: 'nafqindustriesofficial@gmail.com',
      address: 'Khadim Ali Rd, Sialkot, Pakistan',
      hours: '',
      webhookUrl: ''
    },
    social: {
      facebook: { url: '', active: true },
      instagram: { url: '', active: true },
      linkedin: { url: '', active: true },
      x: { url: '', active: true },
      pinterest: { url: 'https://pin.it/2034cL6w5', active: true },
      threads: { url: 'https://www.threads.com/@nafq_industries', active: true }
    },
    footerText:
      'B2B leather garments manufacturing in Sialkot, Pakistan — wholesale, OEM and private label leather jackets, bags, wallets, belts, gloves, vests, trousers, apparel and small leather goods.'
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeImageUrl(url) {
    var trimmed = String(url || '').trim();
    if (!trimmed) return '';
    if (
      trimmed.indexOf('data:image/') === 0 ||
      trimmed.indexOf('http://') === 0 ||
      trimmed.indexOf('https://') === 0 ||
      trimmed.indexOf('../') === 0 ||
      trimmed.indexOf('./') === 0 ||
      trimmed.indexOf('/') === 0
    ) {
      return trimmed;
    }
    return '';
  }

  function sanitizeExternalUrl(url) {
    var trimmed = String(url || '').trim();
    if (!trimmed) return '';
    if (trimmed.indexOf('http://') === 0 || trimmed.indexOf('https://') === 0) {
      return trimmed;
    }
    return 'https://' + trimmed;
  }

  function toAbsolutePublicUrl(url) {
    var trimmed = String(url || '').trim();
    if (!trimmed || trimmed.indexOf('data:') === 0) return '';
    try {
      return new URL(trimmed, global.location.href).href;
    } catch (e) {
      return trimmed;
    }
  }

  function normalizePointList(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.map(function (item, idx) {
      if (typeof item === 'string') {
        return { id: 'pt-' + idx, text: item, active: true };
      }
      return {
        id: item.id || 'pt-' + idx,
        text: item.text || '',
        active: item.active !== false
      };
    });
  }

  function normalizeCategoryTree(cats) {
    if (!Array.isArray(cats)) return [];
    return cats.map(function (l1, i) {
      var childrenL2 = Array.isArray(l1.children)
        ? l1.children.map(function (l2, j) {
            var childrenL3 = Array.isArray(l2.children)
              ? l2.children.map(function (l3, k) {
                  return {
                    id: l3.id || 'sub3-' + i + '-' + j + '-' + k,
                    name: l3.name || '',
                    desc: l3.desc || '',
                    active: l3.active !== false
                  };
                })
              : [];
            return {
              id: l2.id || 'sub-' + i + '-' + j,
              name: l2.name || '',
              desc: l2.desc || '',
              active: l2.active !== false,
              children: childrenL3
            };
          })
        : [];
      return {
        id: l1.id || 'cat-' + i,
        name: l1.name || '',
        desc: l1.desc || '',
        image: l1.image || '',
        imageAlt: l1.imageAlt || '',
        active: l1.active !== false,
        children: childrenL2
      };
    });
  }

  function normalizeSocial(savedSocial, baseSocial) {
    var result = deepClone(baseSocial);
    if (!savedSocial || typeof savedSocial !== 'object') return result;
    Object.keys(result).forEach(function (k) {
      var val = savedSocial[k];
      if (typeof val === 'string') {
        result[k] = { url: val, active: true };
      } else if (val && typeof val === 'object') {
        result[k] = { url: val.url || '', active: val.active !== false };
      }
    });
    return result;
  }

  function applyContactDefaults(contact) {
    var out = Object.assign({}, contact || {});
    if (!out.whatsapp) out.whatsapp = DEFAULT_SITE_DATA.contact.whatsapp;
    if (!out.email) out.email = DEFAULT_SITE_DATA.contact.email;
    if (!out.address || out.address === 'Sialkot, Pakistan') {
      out.address = DEFAULT_SITE_DATA.contact.address;
    }
    return out;
  }

  function mergeWithDefaults(saved) {
    var base = deepClone(DEFAULT_SITE_DATA);
    if (!saved || typeof saved !== 'object') return base;

    if (saved.sections && typeof saved.sections === 'object') {
      Object.assign(base.sections, saved.sections);
    }

    ['company', 'seo', 'theme', 'hero', 'about', 'oem', 'contact'].forEach(function (section) {
      if (saved[section] && typeof saved[section] === 'object') {
        Object.assign(base[section], saved[section]);
      }
    });

    if (saved.hero && Array.isArray(saved.hero.badges)) {
      base.hero.badges = normalizePointList(saved.hero.badges);
    }
    if (saved.about && Array.isArray(saved.about.points)) {
      base.about.points = normalizePointList(saved.about.points);
    }
    if (saved.oem && Array.isArray(saved.oem.points)) {
      base.oem.points = normalizePointList(saved.oem.points);
    }
    if (saved.oem && Array.isArray(saved.oem.capabilities)) {
      base.oem.capabilities = saved.oem.capabilities.map(function (cap, idx) {
        return {
          id: (cap && cap.id) || 'cap-' + idx,
          label: (cap && cap.label) || '',
          value: (cap && cap.value) || '',
          active: !cap || cap.active !== false
        };
      });
    }
    if (saved.seo && Array.isArray(saved.seo.footerItems)) {
      base.seo.footerItems = normalizePointList(saved.seo.footerItems);
    }

    base.social = normalizeSocial(saved.social, base.social);

    [
      'collectionsHeading',
      'collectionsIntro',
      'productsHeading',
      'productsIntro',
      'processHeading',
      'whyHeading',
      'quoteHeading',
      'quoteIntro',
      'footerText'
    ].forEach(function (field) {
      if (typeof saved[field] === 'string') {
        base[field] = saved[field];
      }
    });

    if (Array.isArray(saved.categories)) {
      base.categories = normalizeCategoryTree(saved.categories);
    }
    if (Array.isArray(saved.products)) {
      var prodModel = global.NafqModels && global.NafqModels.Product;
      base.products = prodModel ? prodModel.normalizeList(saved.products) : saved.products;
    }
    if (saved.homeProductsLimit != null && !isNaN(Number(saved.homeProductsLimit))) {
      var lim = Math.floor(Number(saved.homeProductsLimit));
      if (lim >= 1 && lim <= 24) base.homeProductsLimit = lim;
    }
    ['processSteps', 'why', 'faqs'].forEach(function (arrKey) {
      if (Array.isArray(saved[arrKey])) {
        base[arrKey] = saved[arrKey].map(function (item) {
          return Object.assign({}, item, { active: item.active !== false });
        });
      }
    });

    return base;
  }

  function getActiveCategories(site) {
    return ((site && site.categories) || []).filter(function (c) {
      return c && c.active !== false;
    });
  }

  function buildOrgSchema(site) {
    var company = (site && site.company) || {};
    var contact = (site && site.contact) || {};
    var seo = (site && site.seo) || {};
    var social = (site && site.social) || {};
    var logoUrl = sanitizeImageUrl(company.logo) || DEFAULT_LOGO_PATH;
    var absLogo = toAbsolutePublicUrl(logoUrl);
    var activeCats = getActiveCategories(site);

    var sameAs = ['facebook', 'instagram', 'linkedin', 'x', 'pinterest', 'threads']
      .map(function (key) {
        var entry = social[key];
        if (!entry || entry.active === false) return '';
        return sanitizeExternalUrl(entry.url);
      })
      .filter(Boolean);

    var activeFooterSeo = (seo.footerItems || [])
      .filter(function (item) {
        return item && item.active !== false && item.text;
      })
      .map(function (item) {
        return item.text;
      });

    var org = {
      '@type': 'Organization',
      name: company.name || 'NAFQ Industries',
      slogan: company.tagline || '',
      description: seo.description || '',
      url: global.location ? global.location.href.split('#')[0] : '',
      address: {
        '@type': 'PostalAddress',
        streetAddress: contact.address || company.location || 'Khadim Ali Rd, Sialkot, Pakistan',
        addressLocality: company.location || 'Sialkot, Pakistan',
        addressCountry: 'PK'
      }
    };
    if (absLogo) org.logo = absLogo;
    if (activeCats.length) {
      org.makesOffer = activeCats.map(function (cat) {
        return {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Product',
            name: cat.name,
            description: cat.desc
          }
        };
      });
    }
    var knowsAbout = activeCats
      .map(function (cat) { return cat.name; })
      .concat(activeFooterSeo);
    if (knowsAbout.length) org.knowsAbout = knowsAbout;
    if (sameAs.length) org.sameAs = sameAs;
    if (contact.email && contact.email.trim()) org.email = contact.email.trim();
    if (contact.phone && contact.phone.trim()) org.telephone = contact.phone.trim();
    return org;
  }

  var SiteModel = {
    STORAGE_KEY: SITE_STORAGE_KEY,
    DEFAULT_LOGO_PATH: DEFAULT_LOGO_PATH,
    ASSET_LIBRARY: ASSET_LIBRARY,
    getDefaults: function () {
      return deepClone(DEFAULT_SITE_DATA);
    },
    get: function () {
      try {
        var raw = global.localStorage.getItem(SITE_STORAGE_KEY);
        if (raw) return mergeWithDefaults(JSON.parse(raw));

        for (var i = 0; i < PRIOR_STORAGE_KEYS.length; i++) {
          var prevKey = PRIOR_STORAGE_KEYS[i];
          var prevRaw = global.localStorage.getItem(prevKey);
          if (!prevRaw) continue;
          var parsedPrev = JSON.parse(prevRaw);
          if (!Array.isArray(parsedPrev.categories) || !parsedPrev.categories.length || prevKey === 'nafq_site_data_v5') {
            parsedPrev.categories = deepClone(DEFAULT_SITE_DATA.categories);
          }
          if (!Array.isArray(parsedPrev.products) || !parsedPrev.products.length || prevKey === 'nafq_site_data_v5') {
            parsedPrev.products = deepClone(DEFAULT_SITE_DATA.products);
          }
          parsedPrev.contact = applyContactDefaults(parsedPrev.contact);
          var migrated = mergeWithDefaults(parsedPrev);
          global.localStorage.setItem(SITE_STORAGE_KEY, JSON.stringify(migrated));
          return migrated;
        }
        return deepClone(DEFAULT_SITE_DATA);
      } catch (err) {
        console.error('SiteModel.get failed:', err);
        return deepClone(DEFAULT_SITE_DATA);
      }
    },
    save: function (data) {
      var normalized = mergeWithDefaults(data);
      global.localStorage.setItem(SITE_STORAGE_KEY, JSON.stringify(normalized));
      return normalized;
    },
    syncFromServer: function () {
      if (!global.fetch || (global.location && global.location.protocol === 'file:')) {
        return Promise.resolve({ ok: false, data: SiteModel.get() });
      }
      return global
        .fetch('/api/site?_=' + Date.now(), { credentials: 'same-origin', cache: 'no-store' })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (payload) {
          var isLocalOnly = Boolean(payload && payload.localOnly);
          if (payload && payload.initialized && payload.data) {
            var normalized = mergeWithDefaults(payload.data);
            global.localStorage.setItem(SITE_STORAGE_KEY, JSON.stringify(normalized));
            return { ok: true, updated: true, localOnly: isLocalOnly, data: normalized };
          }
          return { ok: true, updated: false, localOnly: isLocalOnly, data: SiteModel.get() };
        })
        .catch(function () {
          return { ok: false, localOnly: true, data: SiteModel.get() };
        });
    },
    saveToServer: function (data) {
      var normalized = SiteModel.save(data);
      if (!global.fetch || (global.location && global.location.protocol === 'file:')) {
        return Promise.resolve({ ok: true, localOnly: true, data: normalized });
      }
      return global
        .fetch('/api/site', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: normalized })
        })
        .then(function (res) {
          return res.json().then(function (json) {
            if (!res.ok) {
              var err = new Error((json && json.error) || 'Failed to save to server');
              err.status = res.status;
              throw err;
            }
            return { ok: true, localOnly: Boolean(json && json.localOnly), data: normalized };
          });
        });
    },
    reset: function () {
      global.localStorage.removeItem(SITE_STORAGE_KEY);
      PRIOR_STORAGE_KEYS.forEach(function (k) {
        global.localStorage.removeItem(k);
      });
      return deepClone(DEFAULT_SITE_DATA);
    },
    resetOnServer: function () {
      var def = SiteModel.reset();
      if (!global.fetch || (global.location && global.location.protocol === 'file:')) {
        return Promise.resolve({ ok: true, data: def });
      }
      return global
        .fetch('/api/site/reset', { method: 'POST', credentials: 'same-origin' })
        .then(function (res) {
          if (!res.ok) throw new Error('Reset failed');
          return { ok: true, data: def };
        });
    },
    uploadMediaToServer: function (dataUrl) {
      if (!dataUrl || !global.fetch || (global.location && global.location.protocol === 'file:')) {
        return Promise.resolve(dataUrl);
      }
      return global
        .fetch('/api/media', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dataUrl: dataUrl })
        })
        .then(function (res) {
          if (!res.ok) return dataUrl;
          return res.json().then(function (json) {
            if (json && !json.localOnly && json.url) return json.url;
            return dataUrl;
          });
        })
        .catch(function () {
          return dataUrl;
        });
    },
    escapeHtml: escapeHtml,
    sanitizeImageUrl: sanitizeImageUrl,
    sanitizeExternalUrl: sanitizeExternalUrl,
    toAbsolutePublicUrl: toAbsolutePublicUrl,
    getActiveCategories: getActiveCategories,
    buildOrgSchema: buildOrgSchema
  };

  global.NafqModels = global.NafqModels || {};
  global.NafqModels.Site = SiteModel;
})(window);

