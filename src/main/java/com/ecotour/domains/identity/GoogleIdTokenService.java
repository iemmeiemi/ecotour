package com.ecotour.domains.identity;

public interface GoogleIdTokenService {

    GoogleProfile verify(String idToken);
}
