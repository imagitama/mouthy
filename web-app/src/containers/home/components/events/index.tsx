import { useEffect, useState } from 'react'

import { PerformanceFields } from '@/modules/performances'
import eventFields from '@/editable-fields/events'
import useMouthy from '@/hooks/useMouthy'
import { getFileAsDataUrl } from '@/utils/files'
import { Event, EventFields } from '@/modules/events'
import { ContentMessageType, sendMessage } from '@/extension'
import { Delete as DeleteIcon } from '@/icons'

import GenericEditor from '@/components/generic-editor'
import Button from '@/components/button'
import ErrorBoundary from '@/components/error-boundary'
import SuccessMessage from '@/components/success-message'
import Table, {
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@/components/responsive-table'
import NoResultsMessage from '@/components/no-results-message'
import useEvents from '@/hooks/useEvents'
import FormattedDate from '@/components/formatted-date'
import Heading from '@/components/heading'
import DialogButton from '@/components/dialog-button'
import FormControls from '@/components/form-controls'
import CheckboxInput from '@/components/checkbox-input'
import Centred from '@/components/centred'

const overrideFields: Partial<Event> = {
  name: 'My Event',
  description: 'This is a good event.',
  genres: ['dnb'],
  tags: ['good_event'],
  startsat: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
  endsat: new Date(Date.now() + 240 * 60 * 1000).toISOString(),
  performances: [
    {
      name: 'Performer A',
      startsat: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      endsat: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      genres: ['house', 'techno'],
    },
    {
      name: 'Performer B',
      startsat: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      endsat: new Date(Date.now() + 55 * 60 * 1000).toISOString(),
    },
    {
      name: 'Performer C',
      startsat: new Date(Date.now() + 55 * 60 * 1000).toISOString(),
      endsat: new Date(Date.now() + 160 * 60 * 1000).toISOString(),
    },
  ] as PerformanceFields[],
  vrchatinstanceid:
    'wrld_6ad41169-1631-40b6-8a8d-491cc39c408b:92902~group(grp_d49c108b-dcf4-49b5-8efa-5cfce12f6c9c)~groupAccessType(plus)~ageGate~region(us)',
}

const LIMIT = 3

const ExistingEvents = ({
  setFormFields,
}: {
  setFormFields: (event: EventFields) => void
}) => {
  const [events, , onRemoveByIndex, clear] = useEvents()
  const [isAllVisible, setIsAllVisible] = useState(false)
  const isTooMany = events.length > LIMIT
  const eventsToShow = isAllVisible ? events : events.slice(0, LIMIT)

  const onOverrideWithEvent = (event: EventFields) => {
    console.debug('ExistingEvents.onOverrideWithEvent', event)
    setFormFields(event)
  }

  const onDeleteAll = () => {
    clear()
  }

  return (
    <Table size="small">
      {events.length ? (
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Starts At</TableCell>
            <TableCell>Created At</TableCell>
            <TableCell></TableCell>
          </TableRow>
        </TableHead>
      ) : null}
      <TableBody>
        {events.length ? (
          eventsToShow.map((eventInfo, i) => (
            <TableRow>
              <TableCell>{eventInfo.event.name}</TableCell>
              <TableCell>
                <FormattedDate
                  date={eventInfo.event.startsat}
                  isRelative={false}
                />
                <br />
                (<FormattedDate date={eventInfo.event.startsat} />)
              </TableCell>
              <TableCell>
                <FormattedDate date={eventInfo.createdat} isRelative={false} />
                <br />
                (<FormattedDate date={eventInfo.createdat} />)
              </TableCell>
              <TableCell>
                <DialogButton
                  dialog={
                    <>
                      Are you sure you want to delete?
                      <FormControls>
                        <Button onClick={() => onRemoveByIndex(i)}>
                          Delete!
                        </Button>
                      </FormControls>
                    </>
                  }
                  icon={<DeleteIcon />}
                  color="secondary"
                />{' '}
                <DialogButton
                  color="secondary"
                  dialog={({ close }) => (
                    <>
                      Are you sure you want to override the form with this
                      event?
                      <FormControls>
                        <Button
                          onClick={() => {
                            onOverrideWithEvent(eventInfo.event)
                            close()
                          }}>
                          Yes
                        </Button>
                      </FormControls>
                    </>
                  )}>
                  Use This Event
                </DialogButton>
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell colSpan={3}>
              <NoResultsMessage>No events saved yet</NoResultsMessage>
            </TableCell>
          </TableRow>
        )}

        <TableRow>
          <TableCell colSpan={4}>
            <FormControls>
              {isTooMany && (
                <Button onClick={() => setIsAllVisible(true)} color="secondary">
                  Show {events.length - LIMIT} more events
                </Button>
              )}
              <DialogButton
                icon={<DeleteIcon />}
                color="secondary"
                dialog={({ close }) => (
                  <>
                    Are you sure you want to delete all events?
                    <FormControls>
                      <Button
                        onClick={() => {
                          onDeleteAll()
                          close()
                        }}>
                        Yes
                      </Button>
                    </FormControls>
                  </>
                )}>
                Delete All Events
              </DialogButton>
            </FormControls>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}

const CreateEventForm = () => {
  const [createdEvent, setCreatedEvent] = useState<null | Event>(null)
  const [data, storeData] = useMouthy()
  const [, storeEvent] = useEvents()

  const onEventCreate = async (event: Partial<Event>) => {
    console.debug('onEventCreate', event)
    setCreatedEvent(event as Event)

    // TODO: handle loading old events that had a poster - this throws an error
    const posterDataUrl = event.posterurl
      ? await getFileAsDataUrl(event.posterurl)
      : null

    sendMessage(ContentMessageType.NewEventData, {
      eventData: {
        fields: event,
        poster: event.posterurl
          ? { dataUrl: posterDataUrl, fileName: event.posterurl.name }
          : null,
      },
    })

    if (data.saveEventsInBrowser) {
      storeEvent({
        ...event,
        // TODO: store posters? maybe most recent only?
        posterurl: null,
      } as Event)
    }
  }

  useEffect(() => {
    sendMessage(ContentMessageType.PageLoaded, { data })
  }, [])

  const [formFields, setFormFields] = useState<null | Partial<Event>>({
    ...eventFields.reduce((newFormFields, fieldConfig) => {
      return {
        ...newFormFields,
        [fieldConfig.name]: fieldConfig.default,
      }
    }, {}),
  })

  return (
    <>
      <Heading variant="h3">Saved Events</Heading>
      <ExistingEvents setFormFields={setFormFields} />
      <Heading variant="h3">New Event</Heading>
      {location.href.includes('test') && (
        <Button
          onClick={() => {
            setFormFields(overrideFields)
          }}>
          FORCE TEST DATA
        </Button>
      )}
      <GenericEditor
        fields={eventFields}
        formFields={formFields}
        setFormFields={setFormFields}
        onDone={onEventCreate}
        isAccordion
        scrollDisabled
        itemTypeSingular="Event"
      />
      <Centred>
        <CheckboxInput
          label="Save event in my browser"
          value={data.saveEventsInBrowser !== false}
          onChange={(newVal) =>
            storeData({
              ...data,
              saveEventsInBrowser: newVal,
            })
          }
        />
      </Centred>
      {createdEvent && (
        <SuccessMessage>
          {data.saveEventsInBrowser !== false ? (
            <>
              Your event "{createdEvent.name}" has been saved into your browser.{' '}
              <br />
              <br />
            </>
          ) : (
            ''
          )}
          The event has been loaded into the extension (if installed).
          <br />
          <br />
          You can now click the buttons below to start pre-filling.
        </SuccessMessage>
      )}
    </>
  )
}

const Events = () => {
  return (
    <ErrorBoundary>
      <CreateEventForm />
    </ErrorBoundary>
  )
}

export default Events
