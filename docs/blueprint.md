# **App Name**: Attendify

## Core Features:

- Attendance Data Input: Users can easily enter the total number of classes and the number of classes attended via dedicated input fields on the website's interface.
- Performance Calculation & Status: The system computes the attendance percentage instantly and displays a clear 'Safe' status for attendance >= 75% or a 'Warning' for < 75% directly on the webpage.
- Dynamic Guidance Message: An AI tool dynamically crafts a personalized message based on the attendance status, providing encouragement for 'Safe' status or practical advice on how many classes to attend/miss for 'Warning' status.
- Attendance Record Persistence: Calculated attendance records, including the generated guidance message, are saved securely to Firebase Firestore for future reference.
- Historical Record Display: All past attendance entries stored in Firebase Firestore are fetched and presented in an easy-to-read list on the user interface of the website.

## Style Guidelines:

- Primary color: A clean, mid-tone blue (#337ACC) symbolizing focus and reliability, used for interactive elements and key highlights across the website.
- Background color: A very light, desaturated blue (#EEF2F5) providing a calm and uncluttered canvas for optimal readability on the website.
- Accent color: A refreshing aqua blue (#4DBFD3) used sparingly for calls to action and to provide visual emphasis, ensuring strong contrast and clear user guidance.
- Body and headline font: 'Inter' (sans-serif) is recommended for its modern, objective, and highly legible appearance suitable for all textual content on the website.
- Minimalist outline icons are preferred for actions such as saving data and displaying records, contributing to a clean and intuitive user experience on the website.
- A straightforward, single-column layout is implemented for inputs and results, prioritizing ease of use and straightforward content readability on the website.
- Subtle visual feedback, such as a gentle fade or slight scale effect, will be used on button presses or when data is successfully saved/loaded to enhance user interaction without distraction.