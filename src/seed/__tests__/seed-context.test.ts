import type { Payload } from 'payload'
import { describe, expect, it } from 'vitest'
import { seed } from '../index'

/**
 * Payload keeps the `context` object it is given as `req.context`, and the storage plugin writes
 * the uploaded file into it (`_payloadCloudStorage`). A context object shared between creates made
 * every photo after the first skip its R2 upload, so each call must get its own object.
 */
describe('seed request context', () => {
  it('gives every Payload call its own context object', async () => {
    const contexts: object[] = []
    let nextId = 1
    const record = (args: { context?: object }) => {
      if (args.context) contexts.push(args.context)
    }
    const fake = {
      find: async (args: { context?: object }) => {
        record(args)
        return { docs: [] }
      },
      create: async (args: { context?: object }) => {
        record(args)
        return { id: nextId++ }
      },
      findGlobal: async () => ({}),
      updateGlobal: async (args: { context?: object }) => {
        record(args)
        return {}
      },
    } as unknown as Payload

    await seed(fake)

    expect(contexts.length).toBeGreaterThan(40)
    expect(new Set(contexts).size).toBe(contexts.length)
  })
})
