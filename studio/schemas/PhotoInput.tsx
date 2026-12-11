// The photo field, with a small picture of the chosen site photo under it
// (an uploaded one shows its own preview already).
import { Card, Flex, Stack, Text } from '@sanity/ui'
import type { ObjectInputProps } from 'sanity'

// where the site's photo files are; set SANITY_STUDIO_SITE_URL once the site is on its own domain
const SITE = (process.env.SANITY_STUDIO_SITE_URL || 'https://alexwilder-dev.github.io/Archies/').replace(/\/?$/, '/')

export function PhotoInput(props: ObjectInputProps) {
  const v = props.value as { existing?: string; upload?: { asset?: unknown } } | undefined
  const existing = v?.existing && !v.upload?.asset ? v.existing : undefined
  return (
    <Stack gap={3}>
      {props.renderDefault(props)}
      {existing && (
        <Card padding={2} radius={2} border tone="transparent">
          <Flex gap={3} align="center">
            <img src={`${SITE}media/${existing}-360.webp`} alt="" style={{ width: 120, height: 90, objectFit: 'cover', borderRadius: 4 }} />
            <Text size={1} muted>
              On the site now
            </Text>
          </Flex>
        </Card>
      )}
    </Stack>
  )
}
