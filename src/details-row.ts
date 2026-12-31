import {html} from 'lit';
import {rowCopy,rowDisc,UI_ICONS,type RowDiscOptions} from './shared/card-primitives';
/**
 * The first line of a native <details> that looks like the library's `disclosure`. These stay native: their content is
 * always in the page, so find-in-page opens it. The element takes the class `family-disclosure`, with `family-surface`
 * for a tile of its own, and its content stands in `family-disclosure-content`.
 */
export const detailsSummary=(options:RowDiscOptions&{label:string;secondary?:unknown})=>html`<summary class="family-row family-disclosure-toggle">${rowDisc(options)}${rowCopy(options.label,options.secondary)}<ha-icon class="family-row-next" .icon=${UI_ICONS.expand} aria-hidden="true"></ha-icon></summary>`;
