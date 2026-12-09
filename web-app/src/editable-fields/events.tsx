import { fieldTypes } from '@/generic-forms'
import { CustomEditableField, EditableField } from './'
import { defaultEventSettings, type Event } from '@/modules/events'
import { nsfwRules } from '@/config'
import PerformancesEditor from '@/components/performances-editor'
import { commonGenres, eventTags, lessCommonGenres, worldTags } from '@/tags'
import VrchatInstanceIdInput from '@/components/vrchat-instance-id-input'

import { nsfwHint as lippyNsfwHint } from '@/integrations/lippy'
import { nsfwHint as vrctlNsfwHint } from '@/integrations/vrc-tl'
import { PerformanceFields } from '@/modules/performances'
import EventSettingsEditor from '@/components/event-settings-editor'

// 2:3 standard movie size
// NOTE: atlassing is configured for 2:3
export const POSTER_WIDTH = 1000
export const POSTER_HEIGHT = 1500

const editableFields: EditableField<Event>[] = [
  {
    name: 'name',
    label: 'Name',
    type: fieldTypes.text,
    hint: 'The name of the event. Keep it short and simple - it is shown in the timeline/calendar.',
    isRequired: true,
  },
  // {
  //   name: "category",
  //   label: "Category",
  //   isRequired: true,
  //   type: fieldTypes.dropdown,
  //   options: Object.entries(EventCategory).map(([type, val]) => ({
  //     label: type,
  //     value: val,
  //   })),
  //   hint: "The event category. Non-music events will NOT be shown in the VRChat world and will be de-prioritized in the timeline.",
  // },
  {
    name: 'description',
    label: 'Description',
    type: fieldTypes.textMarkdown,
    hint: `Explain what your event is, who can come, how to join.
    
Some platforms do not support Markdown formatting so they will be shown as text only.`,
    isRequired: true,
  },
  {
    name: 'genres',
    label: 'Genres',
    type: fieldTypes.tags,
    showRecommendedTags: false,
    showSuggestButton: false, // TODO: finish this
    suggestedTags: {
      Common: commonGenres,
      'Less Common': lessCommonGenres,
    },
    default: [],
    isRequired: true,
    hint: 'Help people find and filter your event.',
  },
  {
    name: 'tags',
    label: 'Tags',
    type: fieldTypes.tags,
    showRecommendedTags: false,
    showSuggestButton: false, // TODO: finish this
    suggestedTags: {
      Events: eventTags,
      World: worldTags,
    },
    default: [],
    isRequired: true,
    hint: 'Help people find and filter your event. Indicate to people what they might expect like flashing lights.',
  },
  {
    name: 'isadult',
    label: 'Is Adult',
    type: fieldTypes.checkbox,
    default: false,
    hint: `Different websites have their own rules about showing adult (NSFW) events. Generally they won't be shown to logged out users or inside VRChat.`,
  },
  {
    name: 'startsat',
    label: 'Starts At',
    type: fieldTypes.date,
    isRequired: true,
  },
  {
    name: 'endsat',
    label: 'Ends At',
    type: fieldTypes.date,
    isRequired: true,
  },
  {
    name: 'posterurl',
    label: 'Poster',
    type: fieldTypes.imageUpload,
    requiredWidth: POSTER_WIDTH,
    requiredHeight: POSTER_HEIGHT,
    allowAnyDimension: true,
    // bucketName: BucketNames.EventPosters,
    hint: ``,
    default: null,
  },
  {
    name: 'performances',
    label: 'Performances',
    type: fieldTypes.custom,
    default: [],
    renderer: ({
      databaseResult,
      formFields,
      addOnSaveCallback,
      extraFormData,
      value,
      onChange,
    }) => (
      <PerformancesEditor
        prefill={extraFormData.performances}
        // event={databaseResult}
        // addOnSaveCallback={addOnSaveCallback}
        eventStartsAt={formFields.startsat}
        eventEndsAt={formFields.endsat}
        value={(value as PerformanceFields[]) || []}
        onChange={onChange}
      />
    ),
  },
  {
    name: 'settings',
    label: 'Settings',
    type: fieldTypes.custom,
    default: null,
    renderer: ({ value, onChange }) => (
      <EventSettingsEditor
        value={value || defaultEventSettings}
        onChange={onChange}
      />
    ),
  } as CustomEditableField<Event, 'settings'>,
  // TODO: support this?
  // {
  //   name: 'vrchatinstanceid',
  //   label: 'VRChat Instance ID',
  //   type: fieldTypes.custom,
  //   default: null,
  //   renderer: ({ value, onChange }) => (
  //     <VrchatInstanceIdInput value={value} onChange={onChange} />
  //   ),
  //   hint: `Force a specific VRChat instance ID here. Leave blank to automatically search for the first VRChat group instance.`,
  //   // Note: The VRChat world shows cached data. It will take some time for VRC players to see your new instance ID.
  // } as CustomEditableField<Event, 'vrchatinstanceid'>,
]

export default editableFields
