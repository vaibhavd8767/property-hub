# Get the active Django User model.
from django.contrib.auth import get_user_model
from django.contrib.auth import authenticate

# Django password validation.
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError

# Django REST Framework serializers.
from rest_framework import serializers

# JWT token generation.
from rest_framework_simplejwt.tokens import RefreshToken


# Get the currently configured User model.
User = get_user_model()


# --------------------------------------------------
# USER REGISTRATION SERIALIZER
# --------------------------------------------------

class RegisterSerializer(serializers.ModelSerializer):

    # Email is compulsory during registration.
    email = serializers.EmailField(
        required=True,
        allow_blank=False,
        allow_null=False
    )

    # Password is write-only for security.
    password = serializers.CharField(
        write_only=True,
        required=True
    )

    # Confirm password field.
    password2 = serializers.CharField(
        write_only=True,
        required=True
    )

    class Meta:
        model = User

        # Fields accepted during registration.
        fields = [
            "id",
            "username",
            "email",
            "password",
            "password2",
        ]

        # User ID is generated automatically.
        read_only_fields = ["id"]

    # Validate username.
    def validate_username(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Username cannot be empty."
            )

        return value

    # Validate and normalize email.
    def validate_email(self, value):

        value = value.strip().lower()

        # Prevent duplicate email registration.
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "Email already registered."
            )

        return value

    # Validate password and confirm password.
    def validate(self, attrs):

        # Both passwords must match.
        if attrs["password"] != attrs["password2"]:
            raise serializers.ValidationError({
                "password2": "Passwords do not match."
            })

        # Apply Django's configured password validators.
        try:
            validate_password(attrs["password"])

        except DjangoValidationError as error:
            raise serializers.ValidationError({
                "password": list(error.messages)
            })

        return attrs

    # Create a new user securely.
    def create(self, validated_data):

        # Remove confirmation password because it is not stored.
        validated_data.pop("password2")

        # Extract the original password.
        password = validated_data.pop("password")

        # create_user automatically hashes the password.
        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        return user


# --------------------------------------------------
# USER LOGIN SERIALIZER
# --------------------------------------------------

class LoginSerializer(serializers.Serializer):

    # Accept username or email as login input.
    username_or_email = serializers.CharField()

    # Password must not be trimmed.
    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    # Validate credentials and generate JWT tokens.
    def validate(self, attrs):

        login_value = attrs.get("username_or_email").strip()
        password = attrs.get("password")

        # By default, treat input as username.
        username = login_value

        # If input contains @, search by email.
        if "@" in login_value:

            user = User.objects.filter(
                email__iexact=login_value
            ).first()

            # Convert email into the actual username.
            if user:
                username = user.get_username()

        # Authenticate the user using Django authentication.
        user = authenticate(
            request=self.context.get("request"),
            username=username,
            password=password
        )

        # Reject invalid credentials.
        if not user:
            raise serializers.ValidationError(
                "Invalid username/email or password."
            )

        # Generate refresh token for authenticated user.
        refresh = RefreshToken.for_user(user)

        # Return user and both JWT tokens.
        return {
            "user": user,
            "refresh": str(refresh),
            "access": str(refresh.access_token),
        }