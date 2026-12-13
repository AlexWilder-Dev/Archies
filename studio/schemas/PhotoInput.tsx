// The photo field: the photo in use, a button to pick another of the site's
// photos from their pictures, and the upload box (an upload is used when there is one).
import { Box, Button, Card, Dialog, Flex, Grid, Stack, Text } from '@sanity/ui'
import { useCallback, useId, useState } from 'react'
import { set, setIfMissing, unset, type ObjectInputProps } from 'sanity'
import { PHOTOS } from './fields'

// where the site's photo files are; set SANITY_STUDIO_SITE_URL once the site is on its own domain
const SITE = (process.env.SANITY_STUDIO_SITE_URL || 'https://alexwilder-dev.github.io/Archies/').replace(/\/?$/, '/')
const thumb = (name: string) => `${SITE}media/${name}-360.webp`
const titleOf = (name: string) => PHOTOS.find((p) => p.value === name)?.title ?? name

const picture = { width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', display: 'block', borderRadius: 3 } as const

export function PhotoInput(props: ObjectInputProps) {
  const { onChange, readOnly } = props
  const v = props.value as { existing?: string; upload?: { asset?: unknown } } | undefined
  const uploaded = Boolean(v?.upload?.asset)
  const existing = v?.existing && !uploaded ? v.existing : undefined
  const [open, setOpen] = useState(false)
  const id = useId()

  const pick = useCallback(
    (name: string) => {
      // the chosen photo replaces an upload (the upload stays in Sanity's media library)
      onChange([setIfMissing({ _type: 'sitePhoto' }), set(name, ['existing']), unset(['upload']), unset(['alt'])])
      setOpen(false)
    },
    [onChange],
  )

  return (
    <Stack gap={3}>
      {existing && (
        <Box style={{ maxWidth: 320 }}>
          <img src={thumb(existing)} alt="" style={picture} />
          <Text size={1} muted style={{ marginTop: 8 }}>
            {titleOf(existing)}
          </Text>
        </Box>
      )}
      <Flex>
        <Button mode="ghost" text={uploaded ? 'Use one of the site’s photos instead' : 'Choose another of the site’s photos'} onClick={() => setOpen(true)} disabled={readOnly} />
      </Flex>
      {props.renderDefault(props)}
      {open && (
        <Dialog id={`${id}-photos`} header="The site’s photos" onClose={() => setOpen(false)} width={3}>
          <Box padding={4}>
            <Grid gridTemplateColumns={[2, 3, 4]} gap={3}>
              {PHOTOS.map((p) => (
                <Card
                  key={p.value}
                  as="button"
                  padding={2}
                  radius={2}
                  border
                  tone={p.value === existing ? 'primary' : 'default'}
                  onClick={() => pick(p.value)}
                  style={{ cursor: 'pointer', textAlign: 'left', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}
                >
                  <img src={thumb(p.value)} alt="" loading="lazy" style={picture} />
                  <Text size={1} style={{ marginTop: 8 }}>
                    {p.title}
                  </Text>
                </Card>
              ))}
            </Grid>
          </Box>
        </Dialog>
      )}
    </Stack>
  )
}
