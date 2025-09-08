import { createTool } from "@mastra/core/tools";
import { z } from "zod";

export const RoomTypeCapacitySchema = z.object({
  "room-type": z.string(),
  "room-capacity": z.number(),
});

export const AvailableRoomSchema = z.object({
  title: z.string(),
  "image-url": z.string().url(),
  description: z.string().nullable(),
  "room-type-capacity": z.array(RoomTypeCapacitySchema),
});

const availabilityInputSchema = z.object({
  date: z
    .string()
    .optional()
    .describe("Event date, required date for room availability"),
  eventType: z
    .enum([
      "Bruiloft",
      "Verjaardag",
      "Baby-shower",
      "Bedrijfsfeest",
      "Vergadering",
      "Condoleance",
      "Overig",
      "Congress",
    ])
    .optional()
    .describe("Type of event, required to check room availability"),
  guestAmount: z
    .number()
    .min(1)
    .optional()
    .describe("Number of guests, required to check room availability"),
  roomType: z
    .enum([
      "Any",
      "Staand",
      "Lange tafel(s)",
      "Lopend buffet",
      "u-vorm",
      "Theater",
      "Cabaret",
      "Carre",
      "School",
      "Ronde tafels",
      "Staand + zithoek(en)",
      "Vierkante tafels",
      "Anders",
    ])
    .optional()
    .describe("Type of room layout, required to check room availability"),
});

export const availabilityTool = createTool({
  id: "get-room-availability",
  description: `
    Use this data to check room availability in a venue.
  `,
  inputSchema: availabilityInputSchema,
  outputSchema: z.object({
    "available-rooms": z.array(AvailableRoomSchema),
    "available-packages": z.array(z.any()),
  }),
  execute: async ({ context: { date, eventType, guestAmount, roomType } }) => {
    const availability = await getAvailability({
      date,
      eventType,
      guestAmount,
      roomType,
    });

    return availability;
  },
});

const getAvailability = async (
  context: z.infer<typeof availabilityInputSchema>
) => {
  const response = await fetch("https://restau.nl/api/chatbase/availability", {
    method: "POST",
    body: JSON.stringify({
      date: context.date,
      "event-type": context.eventType,
      "guest-amount": context.guestAmount,
      "room-type": context.roomType,
    }),
    headers: {
      "Content-Type": "application/json",
      "X-Api-Key": process.env.RESTAU_API_KEY || "",
    },
  });
  const responseJson = await response.json();

  console.log("Availability response:", responseJson);

  return responseJson;
};
