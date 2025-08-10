import { NextResponse } from 'next/server';
import { CheckKhqrStatusResponse } from '@/lib/types';

export async function POST(request: Request) {
  const { transactionId } = await request.json();

  // In a real scenario, you would call ABA Bank's API to check status.
  // Example:
  // const abaApiKey = process.env.ABA_API_KEY;
  // const abaApiUrl = `https://api.aba.bank/v1/khqr/status/${transactionId}`; // Placeholder URL
  // const abaResponse = await fetch(abaApiUrl, {
  //   method: 'GET', // Or POST, depending on ABA API
  //   headers: {
  //     'Authorization': `Bearer ${abaApiKey}`,
  //   },
  // });
  // const abaData = await abaResponse.json();
  // const status = abaData.status; // Assuming ABA returns a status like 'SUCCESS', 'PENDING', 'FAILED'

  // Simulate a delay for API call
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Simulate random payment status for demonstration
  const randomStatus = Math.random() < 0.7 ? 'SUCCESS' : 'FAILED'; // 70% chance of success

  const response: CheckKhqrStatusResponse = {
    transactionId,
    status: randomStatus as 'PENDING' | 'SUCCESS' | 'FAILED', // Cast to correct type
    message: `Simulated payment status: ${randomStatus}`,
  };

  return NextResponse.json(response);
}
