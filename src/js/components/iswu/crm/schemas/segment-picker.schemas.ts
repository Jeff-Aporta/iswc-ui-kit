// @contexto INDICE.md · src/js/components/iswu/crm/README.md
/**
 * segment-picker.schemas.ts — the types of `<iswc-segment-picker>`.
 */

/** The kind of audience: a customer group, a segment or nobody. */
export type SegmentCriterion = 'grupo' | 'segmento' | 'no-inclusivo';

/** A customer group (the audience chosen by hand). */
export type SegmentGroup = {
  /** The id of the group. */
  id: string;
  /** The name of the group. */
  name: string;
  /** What the group is (its description). */
  description: string;
  /** How many clients the group has. */
  clients: number;
};

/** A segment (the audience chosen by its criterion). */
export type SegmentSegment = {
  /** The id of the segment. */
  id: string;
  /** The name of the segment. */
  name: string;
  /** The criterion of the segment (what makes a client belong to it). */
  criterion: string;
};

/** The audience that is chosen (the criterion, the id and the name). */
export type SegmentSelection = {
  /** The kind of audience. */
  type: SegmentCriterion;
  /** The id of the group or the segment (empty when nobody is included). */
  id: string;
  /** The name of the audience. */
  name: string;
  /** The criterion that is at hand (the criterion of the segment, the description of the group). */
  criterion: string;
};

/** The events of the component: `declare static events` in the class. */
export type SegmentPickerEventos = {
  /** The data was loaded: how many groups and segments there are and the criterion that is showing. */
  'iswc-segment-load': { groups: number; segments: number; criterion: SegmentCriterion };
  /** The audience changed: its kind, its id, its name and its criterion. */
  'iswc-segment-change': { type: SegmentCriterion; id: string; name: string; criterion: string };
};
