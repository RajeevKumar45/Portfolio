/**
 * One finding from Hidden Clause Finder's synthetic Founder Contract Pack.
 * Quotes are word for word from data/founder_contract_pack/. All companies are fictional.
 */
export const contractPath = [
  {
    party: 'Halden Retail',
    role: 'Your client',
    document: 'Client contract, section 7.2',
    quote:
      'Supplier shall not use Client Data, and shall ensure that no Sub-processor uses Client Data, to train, fine-tune or improve any artificial intelligence or machine-learning model other than models operated exclusively for Client.',
    meaning: 'You promised the client that nobody trains AI on their data.',
  },
  {
    party: 'Lumora Analytics',
    role: 'You, the founder',
    document: 'Privacy policy, section 4.2',
    quote:
      'We do not allow our service providers to use your personal data to train or improve their artificial intelligence models.',
    meaning: 'You promised your own users the same thing.',
  },
  {
    party: 'Quillnote',
    role: 'The support tool you want to buy',
    document: 'Vendor DPA, section 6.1',
    quote:
      'Quillnote uses the following sub-processors: Meridian Model Labs Inc. (San Francisco, United States) for model inference and the Quality Programme.',
    meaning: 'The new vendor passes your data on to another company.',
  },
  {
    party: 'Meridian Model Labs',
    role: "The vendor's vendor",
    document: 'Vendor DPA, section 4.2',
    quote:
      'Meridian Model Labs Inc. may use Customer Content to train and improve its foundation models unless Customer opts out in writing within 30 days of account creation.',
    meaning: 'And that company trains AI on it. Signing would break both promises.',
  },
] as const;
