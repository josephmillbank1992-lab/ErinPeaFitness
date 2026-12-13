import { createEnquiryHandler } from '../server/enquiry.js';

const handle = createEnquiryHandler();
export const POST = handle;
export const GET = handle;
