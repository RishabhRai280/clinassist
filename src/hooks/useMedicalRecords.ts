'use client';

import { useState } from 'react';

// Mock hook to replicate the blockchain authentication provided in the user's template
export function useMedicalRecords() {
    const [account, setAccount] = useState<string | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [isDoctor, setIsDoctor] = useState(false);

    const init = async () => {
        // Simulate a wallet connection delay
        return new Promise<void>((resolve) => {
            setTimeout(() => {
                // For demonstration, we'll randomly assign a role or keep it patient
                // In a real app, this would connect to MetaMask and check a smart contract
                setAccount('0xMockWalletAddress12345');
                setIsAdmin(false);
                setIsDoctor(false); // Defaulting to patient for the mock flow
                resolve();
            }, 1500);
        });
    };

    return { account, isAdmin, isDoctor, init };
}
