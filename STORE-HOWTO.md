# How to add a product to the store

Everything the store shows comes from `products.json`. Photos go in `images/store/`.

## Add a product
1. Put its photos in `images/store/` (JPEG or WebP, about 1600 px on the long side, under 300 KB each).
2. Copy one of the sample blocks in `products.json`, delete the line `"sample": true,` and fill it in.
3. Tell Claude "update the store" and it goes live.

## Fields
| Field | What it is |
|---|---|
| `id` | Short unique name, lowercase with dashes. Becomes the page address. |
| `name` | Product title. |
| `category` | Wood, Prints, Digital, Odds and ends, or anything else. Each new one becomes a filter button. |
| `summary` | One line under the title. |
| `price` | Number, in dollars, shipping included. |
| `buy` | The Stripe payment link for this product. Empty = the button says "Ask to buy" and emails you. |
| `options` | For sizes or versions: each has a `label`, `price` and its own `buy` link. Use instead of `price` and `buy`. |
| `optionsLabel` | The word above the options, such as "Size". |
| `photos` | List of `src` (file path) and `alt` (what the photo shows). As many as you like. First is the cover, second shows on hover. Landscape photos work best. |
| `description` | One or more paragraphs. The first one is shown large, so make it the hook. |
| `details` | Any label and value pairs: wood, size, finish, care, paper... |
| `featured` | `true` puts this product in the big cover spot at the top of the store. |
| `oneOfAKind` | `true` shows a "One of a kind" tag. |
| `status` | `"sold"` shows Sold and turns off the button. |
| `digital` | `true` for downloads; shows "Nothing ships". |
| `leadTime` | Optional line such as "Made to order, ships in two weeks." |
| `shipping` | Optional; overrides the store-wide shipping line for this product. |

## Categories (top of the file, under `categories`)
Each category name with one line describing it. The order here is the order on the page. A product's `category` must match a name exactly.

## Store-wide lines (top of the file, under `store`)
- `shipping`: shown on every physical product.
- `returns`: your return policy in one line. Empty = not shown.

## Stripe (you do this part)
1. In Stripe, create a payment link for the product at its price.
2. Turn on "Collect customers' addresses" for anything that ships.
3. For one-of-a-kind pieces, turn on "Limit the number of payments" and set it to 1, so it can't sell twice.
4. Paste the link into `buy`.

## Preview
`store.html?preview` shows the sample items (the six made-up products with generated photos). Visitors never see them. Delete a sample block, or remove its `"sample": true` line, when you replace it with a real product.
