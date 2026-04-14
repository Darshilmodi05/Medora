import {
    Html,
    Body,
    Container,
    Heading,
    Text,
    Hr,
    Tailwind,
    Button,
    Link,
    Head,
} from "@react-email/components";

interface Props {
    doctorName: string;
    patientName: string;
    appointmentDate: string;
    meetLink: string;
}

export default function DoctorNotificationEmail({
    doctorName,
    patientName,
    appointmentDate,
    meetLink,
}: Props) {
    return (
        <Html>
            <Head />
            <Tailwind>
                <Body className="bg-gray-100 font-sans">
                    <Container className="bg-white border border-gray-300 rounded-lg p-8 mx-auto my-8 max-w-lg">
                        <Heading className="text-2xl font-bold text-gray-800">
                            New Appointment Booking
                        </Heading>
                        <Text className="text-gray-600 text-base">
                            Hello {doctorName},
                        </Text>
                        <Text className="text-gray-600 text-base">
                            A new appointment has been scheduled with you. Here are the
                            details:
                        </Text>
                        <Hr className="border-gray-300 my-4" />
                        <div>
                            <Text className="text-gray-800 text-base m-0 mb-2">
                                <strong>Patient:</strong> {patientName}
                            </Text>
                            <Text className="text-gray-800 text-base m-0">
                                <strong>Date & Time:</strong> {appointmentDate}
                            </Text>
                        </div>
                        <Hr className="border-gray-300 my-4" />

                        <Button
                            href={meetLink}
                            className="bg-teal-600 text-white font-bold px-6 py-3 rounded-md text-center inline-block"
                        >
                            Join Video Call
                        </Button>

                        <Text className="text-gray-500 text-sm mt-6">
                            If the button doesn't work, you can copy and paste this link into your browser:
                            <br />
                            <Link href={meetLink} className="text-teal-600 underline break-all">
                                {meetLink}
                            </Link>
                        </Text>

                    </Container>
                </Body>
            </Tailwind>
        </Html>
    );
}