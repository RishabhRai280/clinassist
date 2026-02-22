import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const { email, patientName, meetingUrl, id } = await req.json();

        console.log(`[ClinAssist EMAIL MOCK] Sending meeting invite to ${email}`);
        console.log(`Link: ${meetingUrl}`);

        // This is a mock implementation for the hackathon. 
        // In a production environment, you would integrate with Resend, SendGrid, or AWS SES here.

        // Simulating a small delay
        await new Promise(resolve => setTimeout(resolve, 800));

        return NextResponse.json({
            success: true,
            message: `Meeting link sent to ${email}`,
            link: meetingUrl
        });
    } catch (error) {
        console.error('Email API Error:', error);
        return NextResponse.json({
            success: false,
            error: 'Failed to send email'
        }, { status: 500 });
    }
}
