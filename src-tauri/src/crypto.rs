use aes_gcm::{
    Aes256Gcm, Key, Nonce,
    aead::{Aead, KeyInit},
    aes::Aes256,
};
use base64::{Engine, engine::general_purpose::STANDARD};

fn load_cipher() -> Result<Aes256Gcm, Box<dyn std::error::Error>> {
    let hex_key = std::env::var("AES_KEY_HEX")?;
    let key_bytes = hex_decode(hex_key.trim())?;

    if key_bytes.len() != 32 {
        return Err("AES_KEY_HEX must decode to exactly 32 bytes (64 hex characters).".into());
    }

    let key = Key::<Aes256>::try_from(key_bytes.as_slice()).map_err(|_| "Invalid AES-256 key.")?;
    Ok(Aes256Gcm::new(&key))
}

pub fn encrypt_secret(plaintext: &str) -> Result<String, Box<dyn std::error::Error>> {
    let cipher = load_cipher()?;
    let mut nonce_bytes = [0u8; 12];
    getrandom::fill(&mut nonce_bytes)?;
    let nonce = Nonce::try_from(nonce_bytes.as_slice()).map_err(|_| "Invalid AES-GCM nonce.")?;

    let ciphertext = cipher
        .encrypt(&nonce, plaintext.as_bytes())
        .map_err(|error| format!("Encryption failed: {error}"))?;

    let mut combined = Vec::with_capacity(nonce_bytes.len() + ciphertext.len());
    combined.extend_from_slice(&nonce_bytes);
    combined.extend_from_slice(&ciphertext);

    Ok(STANDARD.encode(combined))
}

pub fn decrypt_secret(encoded: &str) -> Result<String, Box<dyn std::error::Error>> {
    let cipher = load_cipher()?;
    let combined = STANDARD.decode(encoded)?;

    if combined.len() < 13 {
        return Err("Invalid encrypted payload.".into());
    }

    let (nonce_bytes, ciphertext) = combined.split_at(12);
    let nonce = Nonce::try_from(nonce_bytes).map_err(|_| "Invalid AES-GCM nonce.")?;
    let plaintext = cipher
        .decrypt(&nonce, ciphertext)
        .map_err(|error| format!("Decryption failed: {error}"))?;

    Ok(String::from_utf8(plaintext)?)
}

fn hex_decode(value: &str) -> Result<Vec<u8>, Box<dyn std::error::Error>> {
    if value.len() % 2 != 0 {
        return Err("AES_KEY_HEX must contain an even number of characters.".into());
    }

    (0..value.len())
        .step_by(2)
        .map(|index| u8::from_str_radix(&value[index..index + 2], 16).map_err(Into::into))
        .collect()
}

#[cfg(test)]
mod tests {
    use super::{decrypt_secret, encrypt_secret};

    #[test]
    fn encrypted_secret_round_trips() {
        std::env::set_var(
            "AES_KEY_HEX",
            "4cafab0b7c1dcb3c506014820d93c668ea733c9c82aa67764971518a8f96e766",
        );

        let encrypted = encrypt_secret("test-password").expect("encryption should succeed");
        let decrypted = decrypt_secret(&encrypted).expect("decryption should succeed");

        assert_eq!(decrypted, "test-password");
    }
}
