import {
  GET_ALL_BAR_ITEMS_WITH_PRODUCTS,
  GET_ALL_BAR_ITEMS,
  GET_ALL_BAR_ITEMS_WITHOUT_BRANDS,
} from '../graphql/queries.js';
import { strapiQueryCached } from './strapiQuery';

export default function loadBarItems() {
  return strapiQueryCached(GET_ALL_BAR_ITEMS_WITH_PRODUCTS)
    .catch(() => strapiQueryCached(GET_ALL_BAR_ITEMS))
    .catch(() => strapiQueryCached(GET_ALL_BAR_ITEMS_WITHOUT_BRANDS))
    .then((data) => data.barItems)
    .catch((error) => {
      console.warn(`My Bar is building without its checklist: ${error.message}`);
      return [];
    });
}
