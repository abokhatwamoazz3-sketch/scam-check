/** How worried the person should be. */
export type Level = 'high' | 'medium' | 'low' | 'none';

/** One warning sign found in the message. */
export interface Sign {
  /** Stable id, used by tests and translations. */
  id: string;
  /** Short title, shown in bold. */
  title: string;
  /** Why this matters, in plain words. */
  why: string;
  /** The words in the message that triggered it, if any. */
  evidence?: string;
  /** 1 = small hint, 5 = on its own almost always a scam. */
  weight: number;
}

/** A link found in the message and what is odd about it. */
export interface LinkReport {
  /** The link as written in the message. */
  raw: string;
  /** Host name, lower case, e.g. "secure.paypal.com.verify-id.xyz". */
  host: string;
  /** The part that says who owns the site, e.g. "verify-id.xyz". */
  site: string;
  /** Plain-words notes about this link. Empty when nothing looks odd. */
  notes: string[];
}

export interface Result {
  level: Level;
  /** Sum of the weights of all signs. */
  score: number;
  /** Strongest first. */
  signs: Sign[];
  links: LinkReport[];
  /** Short headline for the level. */
  headline: string;
  /** What to do, in order. */
  advice: string[];
}
