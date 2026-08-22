/**
 * How many cards are added each time the list is extended. Rendering, not fetching: the
 * whole catalogue arrives in one request, and drawing all of it up front is what would cost
 * a phone.
 */
export const REVEAL_STEP = 24
