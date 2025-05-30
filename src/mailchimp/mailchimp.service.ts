
import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class MailchimpService {
  private readonly apiKey = process.env.MAILCHIMP_API_KEY ?? (() => { throw new Error('MAILCHIMP_API_KEY is not defined'); })();
  private readonly serverPrefix = process.env.MAILCHIMP_PREFIX ?? (() => { throw new Error('MAILCHIMP_PREFIX is not defined'); })();
private readonly audienceId = process.env.MAILCHIMP_AUDIENCE_ID ?? (() => { throw new Error('MAILCHIMP_AUDIENCE_ID is not defined'); })();
  private readonly logger = new Logger(MailchimpService.name);

  async subscribe(email: string, name?: string, lastname?: string) {
    const data = {
      email_address: email,
      status: 'subscribed',
      merge_fields: {
        FNAME: name || '',
        LNAME: lastname || '',
      },
    };

    try {
      const res = await axios.post(
        `https://${this.serverPrefix}.api.mailchimp.com/3.0/lists/${this.audienceId}/members`,
        data,
        {
          auth: {
            username: 'anystring', 
            password: this.apiKey,
          },
        },
      );
      return res.data;
    } catch (error) {
      this.logger.error('Error subscribing to Mailchimp', error.response?.data || error.message);
      throw error;
    }
  }
}
