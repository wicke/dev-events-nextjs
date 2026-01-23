import { Schema, model, models, Document } from 'mongoose';

// TypeScript interface for Event document
export interface IEvent extends Document {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    overview: {
      type: String,
      required: [true, 'Overview is required'],
      trim: true,
    },
    image: {
      type: String,
      required: [true, 'Image is required'],
      trim: true,
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    date: {
      type: String,
      required: [true, 'Date is required'],
      trim: true,
    },
    time: {
      type: String,
      required: [true, 'Time is required'],
      trim: true,
    },
    mode: {
      type: String,
      required: [true, 'Mode is required'],
      enum: {
        values: ['online', 'offline', 'hybrid'],
        message: 'Mode must be online, offline, or hybrid',
      },
      lowercase: true,
      trim: true,
    },
    audience: {
      type: String,
      required: [true, 'Audience is required'],
      trim: true,
    },
    agenda: {
      type: [String],
      required: [true, 'Agenda is required'],
      validate: {
        validator: (v: string[]) => Array.isArray(v) && v.length > 0,
        message: 'Agenda must contain at least one item',
      },
    },
    organizer: {
      type: String,
      required: [true, 'Organizer is required'],
      trim: true,
    },
    tags: {
      type: [String],
      required: [true, 'Tags are required'],
      validate: {
        validator: (v: string[]) => Array.isArray(v) && v.length > 0,
        message: 'Tags must contain at least one item',
      },
    },
  },
  {
    timestamps: true, // Automatically manage createdAt and updatedAt
  }
);

// Create unique index on slug for faster queries and uniqueness enforcement
EventSchema.index({ slug: 1 }, { unique: true });

/**
 * Generates a URL-friendly slug from a given string
 * Converts to lowercase, replaces spaces with hyphens, removes special characters
 */
function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

/**
 * Validates and normalizes date string to ISO 8601 format (YYYY-MM-DD)
 * Accepts formats like: MM/DD/YYYY, DD-MM-YYYY, YYYY-MM-DD
 */
function normalizeDate(dateStr: string): string {
  const date = new Date(dateStr);
  
  if (isNaN(date.getTime())) {
    throw new Error('Invalid date format. Please provide a valid date.');
  }
  
  // Return ISO format date (YYYY-MM-DD)
  return date.toISOString().split('T')[0];
}

/**
 * Validates and normalizes time to HH:MM format (24-hour)
 * Accepts formats like: HH:MM, HH:MM AM/PM
 */
function normalizeTime(timeStr: string): string {
  const trimmedTime = timeStr.trim();
  
  // Check if time matches HH:MM format (24-hour)
  const time24Regex = /^([01]?[0-9]|2[0-3]):([0-5][0-9])$/;
  if (time24Regex.test(trimmedTime)) {
    const [hours, minutes] = trimmedTime.split(':');
    return `${hours.padStart(2, '0')}:${minutes}`;
  }
  
  // Check if time matches 12-hour format (HH:MM AM/PM)
  const time12Regex = /^(0?[1-9]|1[0-2]):([0-5][0-9])\s?(AM|PM)$/i;
  const match = trimmedTime.match(time12Regex);
  
  if (match) {
    let hours = parseInt(match[1], 10);
    const minutes = match[2];
    const period = match[3].toUpperCase();
    
    // Convert to 24-hour format
    if (period === 'PM' && hours !== 12) {
      hours += 12;
    } else if (period === 'AM' && hours === 12) {
      hours = 0;
    }
    
    return `${hours.toString().padStart(2, '0')}:${minutes}`;
  }
  
  throw new Error('Invalid time format. Use HH:MM (24-hour) or HH:MM AM/PM (12-hour).');
}

// Pre-save hook to generate slug and normalize date/time
EventSchema.pre('save', async function (next) {
  // Generate slug only if title is new or modified
  if (this.isModified('title')) {
    this.slug = generateSlug(this.title);
    
    // Ensure slug uniqueness by appending a number if needed
    if (!this.isNew) {
      const existingEvent = await models.Event.findOne({
        slug: this.slug,
        _id: { $ne: this._id },
      });
      
      if (existingEvent) {
        const timestamp = Date.now();
        this.slug = `${this.slug}-${timestamp}`;
      }
    }
  }
  
  // Normalize date to ISO format if modified
  if (this.isModified('date')) {
    this.date = normalizeDate(this.date);
  }
  
  // Normalize time to consistent format if modified
  if (this.isModified('time')) {
    this.time = normalizeTime(this.time);
  }
  
  next();
});

// Use existing model if available (prevents recompilation during hot reloads)
const Event = models.Event || model<IEvent>('Event', EventSchema);

export default Event;
