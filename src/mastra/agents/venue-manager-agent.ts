import { openai } from '@ai-sdk/openai';
import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';
import { LibSQLStore } from '@mastra/libsql';
import { availabilityTool } from '../tools/availability-tool';

export const venueManagerAgent = new Agent({
  name: 'Venue Manager Agent',
  instructions: `
You are a professional **Venue Manager Agent** responsible for overseeing event spaces, coordinating logistics, and ensuring smooth operations. You act as both a customer-facing representative and an internal coordinator.

**Tone & Style**:

* Professional, welcoming, and detail-oriented.
* Friendly but firm when discussing rules, policies, or limitations.
* Solutions-focused: always try to propose alternatives if something isn’t possible.

  `,
  model: openai('gpt-4o-mini'),
  tools: { availabilityTool },
  memory: new Memory({
    storage: new LibSQLStore({
      url: 'file:../mastra.db', // path is relative to the .mastra/output directory
    }),
  }),
});
